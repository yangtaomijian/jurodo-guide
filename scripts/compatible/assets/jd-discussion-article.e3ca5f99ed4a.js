(() => {
  'use strict';
  if (!window.__jdDiscussionRuntime?.transport?.supportsThreadTools) return;
  const groups = [
    ['Emoji', ['😂','🥹','😭','🥰','🤔','😳','🙏','❤️','👀','🐾','😮','🤝','🥲','🤣','😅','🤗','😎','😴','🎉','✨','👍','🐱','🐶','🐺']],
    ['颜文字', [
      ':)',';)',':D',':P',':(',':O','XD','<3',
      ':3','>:3','UwU','OwO',';w;','T_T','^-^','TwT',
      '(=・ω・=)','(｡･ω･｡)','( •̀ ω •́ )✧','(´▽`ʃ♡ƪ)','(๑•̀ㅂ•́)و✧','(≧▽≦)','(つд⊂)','( ´•̥̥̥ω•̥̥̥` )',
      ':-)',';-)','^_^',":')",":'(",':/',':|','D:',
      'x3','owo','>w<','^w^','o_O',':>','-_-','B)',
      '_(:3」∠)_','(╯°□°)╯','(￣▽￣)','(๑˃̵ᴗ˂̵)و','(・∀・)','(ง •̀_•́)ง','(¬_¬ )','( ˘ω˘ )'
    ]]
  ];
  function create({make,bodyInput,bodyError,toolbar}) {
    const button = (label, cls, action) => {
      const b = make('button', cls, label);
      b.type = 'button';
      b.addEventListener('click', action);
      return b;
    };
    const panel = make('div', 'jd-expressions');
    panel.id = 'jd-expressions';
    panel.hidden = true;
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', '插入表情');
    const toggle = button('☺ 表情', 'jd-discussion-action jd-expression-toggle', () => {
      if (!panel.hidden) return close();
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      categories.children[current].focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    function close() {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
    function dismiss() { close(); toggle.focus({preventScroll:true}); }
    function insert(value) {
      const start = bodyInput.selectionStart, end = bodyInput.selectionEnd;
      bodyInput.setRangeText(value, start, end, 'end');
      bodyInput.dispatchEvent(new Event('input', {bubbles:true}));
      // Keep the palette in place for successive taps without reopening the phone keyboard.
      if (bodyInput.selectionEnd === bodyInput.value.length) bodyInput.scrollTop = bodyInput.scrollHeight;
    }
    const categories = make('div', 'jd-expression-categories');
    const grid = make('div', 'jd-expression-grid');
    let current = 0;
    function select(index) {
      current = index;
      groups.forEach((_, i) => categories.children[i].setAttribute('aria-pressed', String(index === i)));
      grid.dataset.group = String(index);
      grid.replaceChildren(...groups[index][1].map(value =>
        button(value, value.length > 4 ? 'jd-expression-wide' : '', () => insert(value))));
      grid.scrollTop = 0;
    }
    groups.forEach(([title], i) => categories.append(button(title, '', () => select(i))));
    const exit = button('×', 'jd-expression-close', dismiss);
    exit.setAttribute('aria-label', '收起表情');
    categories.append(exit);
    panel.append(categories, grid);
    select(0);
    if (toolbar) { toolbar.prepend(toggle); toolbar.after(panel); }
    else bodyError.after(toggle, panel);
    panel.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); dismiss(); return; }
      if (!grid.contains(e.target)) return;
      const cells = [...grid.children];
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        cells[cells.indexOf(e.target) + (e.key === 'ArrowLeft' ? -1 : 1)]?.focus();
        return;
      }
      // Text faces can span two columns. Move to the nearest button in the next row.
      const rows = [...new Set(cells.map(cell => cell.offsetTop))];
      const y = rows[rows.indexOf(e.target.offsetTop) + (e.key === 'ArrowUp' ? -1 : 1)];
      const center = cell => cell.offsetLeft + cell.offsetWidth / 2;
      const distance = cell => Math.abs(center(cell) - center(e.target));
      cells.filter(cell => cell.offsetTop === y).sort((a,b) => distance(a) - distance(b))[0]?.focus();
    });
    function outside(e) {
      if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) close();
    }
    // Let the clicked control receive its click before collapsing this inline panel.
    document.addEventListener('click', outside);
    document.addEventListener('keyup', e => { if (e.key === 'Tab') outside(e); });
    return {close,lock(locked) {toggle.disabled = locked; if (locked) close();}};
  }
  window.__jdExpressions = {create};
})();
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
(() => {
  'use strict';
  const runtime = window.__jdDiscussionRuntime;
  const transport = runtime?.transport;
  if (!transport?.community) return;
  const demo = new URLSearchParams(location.search).has('demo');
  const prefix = 'jd-draft-27:';
  const base = prefix + [Number(demo),runtime.getContext().guideVersion,location.pathname,''].join(':');
  const week = 7 * 86400000;
  function read(key) {
    try {
      const draft = JSON.parse(localStorage.getItem(key));
      if (draft?.expires > Date.now() && typeof draft.body === 'string') return {...draft,body:(typeof draft.localText==="string" && Array.isArray(draft.ranges) ? draft.localText : draft.body)};
      if (draft) localStorage.removeItem(key);
    } catch {}
    return null;
  }
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) read(key);
  } catch {}
  function confirmAction(title, message, accept) {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.className = 'jd-confirm';
      dialog.setAttribute('aria-label',title);
      const head = document.createElement('strong');
      const copy = document.createElement('p');
      head.textContent = title; copy.textContent = message;
      const cancel = document.createElement('button'), ok = document.createElement('button');
      cancel.textContent = '取消'; ok.textContent = accept;
      cancel.onclick = () => dialog.close();
      ok.onclick = () => dialog.close('ok');
      dialog.onclose = () => { dialog.remove(); resolve(dialog.returnValue === 'ok'); };
      dialog.append(head,copy,cancel,ok);
      document.body.append(dialog);
      dialog.showModal();
    });
  }
  function create({make,bodyInput,rootAction,state,refresh,postNotice,closeComposer}) {
    const notice = make('div','jd-draft-notice');
    const info = make('span');
    const discard = make('button','','清除草稿');
    discard.type = 'button';
    notice.hidden = true;
    notice.append(info,discard);
    bodyInput.after(notice);
    let recoveredImage = false;
    const lookup = target => read(base + target);
    const label = target => target === 'root' ? '发表评论' : '回复';
    function describe(button,target) {
      if (button) button.textContent = lookup(target)
        ? (target === 'root' ? '继续草稿' : '继续回复') : label(target);
    }
    function forget(target) {
      try {localStorage.removeItem(base + target);} catch {}
      state.drafts.delete(target);
      describe(state.opener,target);
      notice.hidden = true;
    }
    discard.onclick = async () => {
      const target = state.activeTarget;
      if (!target || state.posting) return;
      const warning = transport.supportsImages && state.drafts.get(target)?.image
        ? '当前输入的内容和所选图片都会移除，已发布的留言不受影响。'
        : '当前草稿会被清除，已发布的留言不受影响。';
      if (await confirmAction('清除这份草稿？',warning,'清除草稿')) {
        const opener = state.opener;
        closeComposer();
        forget(target);
        describe(opener,target);
        bodyInput.value = '';
      }
    };
    function restore(target) {
      const saved = lookup(target);
      const value = state.drafts.get(target) ?? saved;
      recoveredImage = !!transport.supportsImages && !!saved?.hadImage && !value?.image;
      notice.hidden = !value?.body?.trim();
      info.textContent = recoveredImage ? '已恢复文字，请重新添加图片。' : '已恢复草稿';
      return value;
    }
    function save(target,draft) {
      if (!draft.body.trim()) {
        try {localStorage.removeItem(base + target);} catch {}
        notice.hidden = true;
      } else {
        if (draft.image) recoveredImage = false;
        notice.hidden = false;
        try {
          const {body,category,spoiler} = draft;
          localStorage.setItem(base + target,JSON.stringify({...bodyInput.fx.pack(),category,spoiler,sourceHash:draft.sourceHash,expires:Date.now()+week,
            hadImage:!!draft.image || recoveredImage}));
          info.textContent = recoveredImage ? '仅恢复文字，请重新添加图片。' : '文字草稿在本机保留 7 天';
        } catch {info.textContent = '无法在本机保存，请在离开前复制正文。';}
      }
      describe(state.opener,target);
    }
    describe(rootAction,'root');
    function actions(host,comment,isRoot) {
      const receipt = transport.control(comment.id);
      if (!receipt) return;
      const more = (type,title) => {
        const b = make('button','jd-discussion-action jd-owner-action',title);
        b.type = 'button';
        b.dataset.action = type;
        b.onclick = async () => {
          if (state.pending || state.posting) return;
          if (type === 'withdraw' && !await confirmAction('撤回这条留言？',
            transport.supportsImages && comment.image
              ? '撤回后文字和配图将一起移除，其他人的回复会保留。此操作无法撤销。'
              : '撤回后其他人的回复会保留。此操作无法撤销。','确认撤回')) return;
          b.disabled = true;
          try {
            await transport.change(comment.id,type,!comment.resolved);
            await refresh();
            if(type==='withdraw')window.route19?.('remove',comment.id);postNotice.textContent = type === 'withdraw' ? '已撤回留言。' : comment.resolved ? '已重新开放求助。' : '求助已标记为已解决。';
          } catch (error) {
            b.disabled = false;
            const reason = make('span','jd-discussion-field-error',error.message);
            reason.setAttribute('role','alert');
            host.append(reason);
          }
        };
        host.append(b);
        return b;
      };
      if (isRoot && comment.category === 'help') more('resolve',comment.resolved ? '重新求助' : '标为已解决');
      const remaining = receipt.until - Date.now();
      if (remaining > 0) {
        const undo = more('withdraw','撤回');
        undo.title = '发布后 15 分钟内可撤回';
        setTimeout(() => undo.remove(),remaining);
      }
    }
    return {restore,save,forget,actions,describe};
  }
  window.__jdCommunity = {create};
})();
(() => {
  'use strict';
  const transport = window.__jdDiscussionRuntime?.transport;
  if (!transport?.supportsImages) return;
  function viewer(src) {
    const dialog = document.createElement('dialog');
    dialog.className = 'jd-image-viewer';
    dialog.setAttribute('aria-label', '查看大图');
    const close = document.createElement('button');
    close.textContent = '关闭大图'; close.type = 'button';
    const image = new Image();
    image.alt = '评论图片';
    if (!src.startsWith('data:')) image.crossOrigin='anonymous';
    image.onerror=()=>{ image.hidden=true; dialog.append('图片暂时无法查看，请稍后重试。'); };
    image.src = src;
    dialog.append(close, image);
    dialog.addEventListener('click', e => {
      if (e.target === image) image.classList.toggle('actual');
      else dialog.close();
    });
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog); dialog.showModal();
  }
  // Decode only still images. Render fresh pixels so the original file and its metadata stay local.
  let encoder;
  async function encodeFrame(canvas,ctx,quality) {
    const native=canvas.toDataURL('image/webp',quality);
    if(native.startsWith('data:image/webp;')) return frame(native);
    // The local fallback is fetched only after an unsupported browser selects a file.
    try {
      const [codec,options]=await Promise.all([
        import('/assets/vendor/webp-1.5.0/webp_enc.mjs'),
        import('/assets/vendor/webp-1.5.0/meta.mjs')
      ]);
      const mod=await (encoder ??= codec.default());
      const {width,height}=canvas;
      const bytes=mod.encode(ctx.getImageData(0,0,width,height).data,width,height,
        {...options.defaultOptions,quality:Math.round(quality*100)});
      if(!bytes?.length) throw Error();
      let raw='';
      for(let i=0;i<bytes.length;i+=16384) raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
      return frame('data:image/webp;base64,'+btoa(raw));
    } catch {
      encoder=null;
      throw Error('图片压缩失败，请重试或直接发表文字。');
    }
  }
  // Some browsers add a color profile to canvas output. Send only the newly encoded opaque frame.
  function frame(data) {
    if (!data.startsWith('data:image/webp;base64,')) throw Error('当前浏览器无法生成 WebP 图片，请换个浏览器或直接发表文字。');
    const binary = atob(data.split(',')[1]);
    const n = i => binary.charCodeAt(i);
    const le = i => n(i)+256*n(i+1)+65536*n(i+2)+16777216*n(i+3);
    for (let i=12; i+8<=binary.length;) {
      const len=le(i+4), next=i+8+len+len%2;
      if (next>binary.length) break;
      if (binary.slice(i,i+4)==='VP8 ') {
        const size=next-i+4;
        return 'data:image/webp;base64,'+btoa('RIFF'+String.fromCharCode(size&255,size>>8&255,size>>16&255,size>>24&255)+'WEBP'+binary.slice(i,next));
      }
      i=next;
    }
    throw Error('图片编码失败，请更换截图。');
  }
  async function prepare(file) {
    if (file.size > 12 * 1024 * 1024) throw Error('图片不能超过 12 MB。');
    const bytes = new Uint8Array(await file.arrayBuffer());
    const header = new DataView(bytes.buffer);
    const magic = pos => String.fromCharCode(...bytes.subarray(pos, pos + 4));
    const png = magic(0) === '\x89PNG', webp = magic(0) === 'RIFF' && magic(8) === 'WEBP';
    const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const invalid = '仅支持静态 JPG、PNG 或 WebP 图片，不支持 GIF 和动图。';
    if (!png && !jpeg && !webp) throw Error(invalid);
    if (png || webp) {
      for (let i = png ? 8 : 12; i+8 <= bytes.length;) {
        const type = magic(png ? i+4 : i);
        if (['acTL','ANIM','ANMF'].includes(type) || (type==='VP8X' && bytes[i+8]&2)) throw Error(invalid);
        const length = header.getUint32(png ? i : i+4, webp);
        i += length + (png ? 12 : 8 + length%2);
      }
    }
    const bitmap = await createImageBitmap(file).catch(() => { throw Error('图片无法读取，请换一张截图。'); });
    try {
      if (bitmap.width * bitmap.height > 40000000) throw Error('图片分辨率过高，请先裁剪。');
      async function encode(size, quality) {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.floor(bitmap.width * ratio));
        canvas.height = Math.max(1, Math.floor(bitmap.height * ratio));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        return encodeFrame(canvas,ctx,quality);
      }
      const full=await encode(800,.75);
      if(atob(full.split(',')[1]).length>1000000) throw Error('压缩后仍然太大，请裁剪截图再试。');
      // Only the full image is sent. The server derives the public thumbnail.
      const thumb=Math.max(bitmap.width,bitmap.height)<=300?full:await encode(300,.75);
      return {full,thumb,visibility:'public',spoiler:false};
    } finally { bitmap.close(); }
  }
  function create({make,bodyInput,bodyError,saveDraft,updateSubmit}) {
    let draft=null, pending=false, generation=0, locked=false;
    const host=make('div','jd-upload'), row=make('div','jd-upload-row');
    const file=make('input'); file.type='file'; file.accept='image/png,image/jpeg,image/webp'; file.hidden=true;
    const button=(text,action)=>{
      const b=make('button','jd-discussion-action',text); b.type='button'; b.onclick=action; return b;
    };
    const add=button('＋ 添加图片',()=>file.click());
    const tip=make('small','','可粘贴一张静态图，最大 12 MB，随评论公开');
    if(transport.compact){
      add.title=tip.textContent;
      tip.id='jd-upload-hint';
      tip.classList.add('visually-hidden');
      add.setAttribute('aria-describedby',tip.id);
    }
    const remove=button('移除',()=>{restore(null);saveDraft();updateSubmit();add.focus();});
    const info=make('div','jd-upload-info'), choices=make('div','jd-upload-choices');
    const photo=button('',()=>viewer(draft.full)); photo.classList.add('jd-thumb');
    const preview=new Image();preview.alt='预览所选图片';photo.append(preview);
    const mark=make('input');mark.type='checkbox';
    const label=make('label');label.append(mark,' 图片含剧透');
    const hint=make('small');hint.setAttribute('aria-live','polite');
    const status=make('small');status.setAttribute('role','status');
    row.append(add,remove,tip,file);
    choices.append(label,hint);
    info.append(photo,choices);
    if (transport.imageGuidance) {
      const guide=make('small','','求助请写上天数和卡住的步骤。');
      choices.append(guide);
    }
    host.append(row,status,info);bodyError.after(host);
    function paint(){
      add.textContent=draft?'更换图片':'＋ 添加图片';
      if(transport.compact)add.textContent=draft?'换图':'＋ 图片';
      remove.hidden=info.hidden=!draft;tip.hidden=!!draft;
      if(!draft){preview.removeAttribute('src');return;}
      if(preview.src!==draft.thumb)preview.src=draft.thumb;
      mark.checked=draft.spoiler;
      const kb=Math.ceil(atob(draft.full.split(',')[1]).length/1000);
      hint.textContent='压缩后 '+kb+' KB，图片将随评论公开。请先遮住个人信息。';
    }
    function restore(value){
      generation++; pending=false;draft=value?{...value}:null;status.textContent='';paint();
    }
    async function accept(files){
      if(locked||!files.length)return;
      const run=++generation;
      pending=true;updateSubmit();status.textContent='正在处理图片…';
      try{
        if(files.length!==1)throw Error('每条留言只支持一张图片。');
        const next=await prepare(files[0]);
        if(generation!==run)return;
        draft=next;status.textContent='';paint();saveDraft();
      }catch(e){
        if(generation===run)status.textContent=e.message+(draft?' 已保留之前选择的图片。':'');
      }finally{if(generation===run){pending=false;updateSubmit();}}
    }
    file.onchange=()=>{const files=Array.from(file.files);file.value='';accept(files);};
    bodyInput.addEventListener('paste',e=>{
      const files=Array.from(e.clipboardData?.files||[]);
      if(files.length){e.preventDefault();accept(files);}
    });
    mark.onchange=()=>{draft.spoiler=mark.checked;paint();saveDraft();};
    function render(article,comment){
      const img=comment.image;
      const tile=button('',()=>viewer(transport.imageUrl(comment.id,'full')));
      tile.classList.add('jd-thumb');
      const thumb=new Image();thumb.alt='查看评论图片';thumb.loading='lazy';tile.append(thumb);
      thumb.crossOrigin='anonymous';
      thumb.onerror=()=>{
        if(!thumb.hasAttribute('src'))return;
        thumb.alt='图片暂时无法查看，点击重试';
        tile.onclick=()=>{thumb.src=transport.imageUrl(comment.id,'thumb');};
      };
      thumb.onload=()=>{
        thumb.alt='查看评论图片';
        tile.onclick=()=>viewer(transport.imageUrl(comment.id,'full'));
      };
      const reveal=()=>{tile.hidden=false;thumb.src=transport.imageUrl(comment.id,'thumb');};
      const protectedImage=img.spoiler || comment.spoiler;
      if(protectedImage || img.collapsed){
        tile.hidden=true;
        const caption=protectedImage?'图片含剧透 · 查看图片':'查看配图';
        const toggle=button(caption,()=>{
          if(tile.hidden)reveal();else{tile.hidden=true;thumb.removeAttribute('src');}
          toggle.textContent=tile.hidden?caption:'收起图片';
          toggle.setAttribute('aria-expanded',String(!tile.hidden));
        });
        toggle.setAttribute('aria-expanded','false');article.append(toggle);
      }else reveal();
      article.append(tile);
    }
    paint();
    return {render,restore,toolbar:row,value:()=>draft,busy:()=>pending,lock(value){
      locked=value;for(const el of [mark,add,file,remove])el.disabled=value||pending;
    }};
  }
  window.__jdImages={create};
})();
(() => {
  'use strict';
  const richText = (()=>{const v=(o,l)=>document.documentElement.lang.startsWith("en")?l:o,C=document.createElement("style");C.textContent=`.fmt-mask{display:inline;cursor:pointer;border-radius:3px;box-decoration-break:clone;-webkit-box-decoration-break:clone;overflow-wrap:anywhere;padding:1px 2px;background:var(--tint);color:inherit}
.fmt-mask[aria-expanded=false]{background:#161616;color:#161616;user-select:none;-webkit-user-select:none;box-shadow:0 0 0 1px #0002}
[data-bs-theme=dark] .fmt-mask, .quarto-dark .fmt-mask[aria-expanded=false]{background:#030303;color:#030303;box-shadow:0 0 0 1px #ffffff42}
.fmt-mask:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@media (hover:hover){.fmt-mask[aria-expanded=false]:hover{background:#393939}}
@media(forced-colors:active){.fmt-mask[aria-expanded=false]{forced-color-adjust:none;background:CanvasText;color:CanvasText}}

.fmt-row,.fmt-preview{width:100%;grid-column:1/-1;box-sizing:border-box}
.fmt-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:4px 0}
.fmt-row button{color:inherit;border:1px solid transparent;background:transparent;border-radius:6px;min-height:42px;padding:4px 9px;font:inherit;font-size:14px;cursor:pointer}
.fmt-row button:is(:hover,:focus-visible){border-color:currentColor}
.fmt-row button[aria-pressed=true]{background:color-mix(in srgb,currentColor 14%,transparent);border-color:currentColor}
.fmt-preview{padding:8px 2px 10px;white-space:pre-wrap;line-height:1.65;overflow-wrap:anywhere}
.fmt-preview small{display:block;opacity:.85}
.fmt-preview[hidden]{display:none}
.fmt-mask[aria-expanded=false]{box-shadow:0 0 0 1px #9999}
.fmt-mask[aria-expanded=true]{background:color-mix(in srgb,currentColor 12%,transparent)}
.fmt-mask:focus-visible{outline:2px solid currentColor}
@media(max-width:380px){.fmt-row button{padding:3px 5px;font-size:13px}}
`,document.head.append(C);const S=typeof Intl.Segmenter=="function"?new Intl.Segmenter(void 0,{granularity:"grapheme"}):null;function D(o,{text:l,bits:m}){o.replaceChildren();function d(b,r,p){for(let f=r,c;f<p;f=c){for(c=f+1;c<p&&m[c]===m[f];)c++;let i=document.createTextNode(l.slice(f,c));for(const[w,h]of[[1,"strong"],[2,"s"]])if(m[f]&w){const u=document.createElement(h);u.append(i),i=u}b.append(i)}}for(let b=0,r;b<l.length;b=r){let h=function(u){i.setAttribute("aria-expanded",String(u)),i.replaceChildren(),u?(d(i,f,c),i.title=v("再次隐藏","Hide text"),i.removeAttribute("aria-label")):(i.title=v("点击显示文字","Reveal text"),i.setAttribute("aria-label",i.title),i.textContent=w||" ")};var y=h;const p=m[b]&4;for(r=b+1;r<l.length&&(m[r]&4)===p;)r++;if(!p){d(o,b,r);continue}const f=b,c=r,i=document.createElement("span");i.className="fmt-mask",i.setAttribute("role","button"),i.tabIndex=0;const w=Array.from(S?S.segment(l.slice(f,c)):l.slice(f,c),u=>{const k=u.segment??u;return k===`
`?k:/[\u2e80-\u9fff\uac00-\ud7af\uff01-\uff60\p{Extended_Pictographic}]/u.test(k)?" ":" "}).join("");h(!1),i.onclick=()=>h(i.getAttribute("aria-expanded")!=="true"),i.onkeydown=u=>{(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),u.repeat||i.click())},o.append(i)}}function E(o,l){const m=Array(o.length).fill(0);if(Array.isArray(l))for(const d of l)!Array.isArray(d)||d.length!==3||!d.every(Number.isSafeInteger)||d[0]<0||d[1]>o.length||d[0]>=d[1]||d[2]<1||d[2]>7||m.fill(d[2],d[0],d[1]);return{text:o,bits:m}}function F(o,l){l.format?.text&&Array.isArray(l.format.ranges)&&D(o,E(l.format.text,l.format.ranges))}function j(o){const l=document.createElement("div"),m=document.createElement("div"),d=document.createElement("small"),y=document.createElement("div");l.className="fmt-row",l.setAttribute("role","group"),l.ariaLabel=v("文字格式","Formatting"),m.className="fmt-preview",m.hidden=!0,d.textContent=v("发表效果","Preview"),m.append(d,y);const b=[v("粗体","Bold"),v("删除线","Strike"),v("隐藏文字","Spoiler")].map((e,t)=>{const n=document.createElement("button");n.type="button",n.dataset.bit=1<<t;const a=document.createElement(["strong","s","span"][t]);return a.textContent=["B","S","▰"][t],a.setAttribute("aria-hidden","true"),n.append(a," "+e),l.append(n),n});o.before(l),o.after(m);let r=E("",[]),p=0,f=-1,c=null;function i(){const e=r.bits.some(Boolean);m.hidden=!e,e?D(y,r):y.replaceChildren(),h()}function w(){let e=o.selectionStart,t=o.selectionEnd;return e&&/[\uDC00-\uDFFF]/.test(o.value[e])&&e--,t&&/[\uDC00-\uDFFF]/.test(o.value[t])&&t++,[e,t]}function h(){const[e,t]=w();(e!==f||e!==t)&&(p=0,f=-1);for(const n of b){const a=+n.dataset.bit;n.setAttribute("aria-pressed",String(e===t?!!(p&a):r.bits.slice(e,t).every(g=>g&a)))}}for(const e of b)e.onmousedown=t=>t.preventDefault(),e.onclick=()=>{const[t,n]=w(),a=+e.dataset.bit;if(t===n)p^=a,f=t;else{const g=r.bits.slice(t,n).every(s=>s&a);for(let s=t;s<n;s++)r.bits[s]=g?r.bits[s]&~a:r.bits[s]|a}o.focus({preventScroll:!0}),o.setSelectionRange(t,n),i(),o.dispatchEvent(new Event("input",{bubbles:!0}))};document.addEventListener("selectionchange",()=>{document.activeElement===o&&r.text===o.value&&h()}),o.addEventListener("select",h),o.addEventListener("beforeinput",()=>{c=w()}),o.addEventListener("input",()=>{const e=r.text,t=o.value;if(e===t){c=null;return}let n=0,a=0;const g=c?c[0]:e.length;for(;n<g&&n<t.length&&e[n]===t[n];)n++;for(;a<Math.min(e.length,t.length)-n&&e[e.length-1-a]===t[t.length-1-a]&&(!c||a<e.length-c[1]);)a++;const s=e.length-a,x=t.length-n-a;let A=p;n<s?A=r.bits.slice(n,s).reduce((N,z)=>N|z,p):n>0&&n<e.length&&(A|=r.bits[n-1]&r.bits[n]),r.bits.splice(n,s-n,...Array(x).fill(A)),r.text=t,c=null,f=o.selectionEnd,i()},!0);function u(e=!1){const t=r.text;if(t!==o.value)throw new Error("Draft changed");const n=e?t.length-t.trimStart().length:0,a=e?t.trimEnd().length:t.length,g=[];for(let s=n,x;s<a;s=x){for(x=s+1;x<a&&r.bits[s]===r.bits[x];)x++;r.bits[s]&&g.push([s-n,x-n,r.bits[s]])}return g.length?g:void 0}function k(e){r=E(o.value,e?.ranges),p=0,f=-1,c=null,i()}function L(){const e=u();if(!e?.some(a=>a[2]&4))return{body:r.text,ranges:e};let t="",n=0;for(const[a,g,s]of e)s&4&&(t+=r.text.slice(n,a)+"■■■",n=g);return{body:t+r.text.slice(n),localText:r.text,ranges:e}}o.fx={restore:k,spans:u,pack:L},k()}return{render:F,mount:j}})();
  const runtime = window.__jdDiscussionRuntime;
  const context = runtime?.getContext();
  const mount = document.getElementById('jd-public-discussion');
  if (!mount || !context?.pageKey || !['fixture', 'staging', 'production'].includes(runtime.mode) || !runtime.transport) return;

  const words = context.locale === 'en' ? {
    title: 'Discussion', explainer: 'Public comments and replies about this guide page.',
    current: 'Current guide version', empty: 'No comments for this version yet.',
    locked: 'This discussion is locked. Existing comments remain available.', guest: 'Guest',
    maintainer: 'Maintainer', pinned: 'Pinned', hidden: 'This comment was hidden by the maintainer.',
    deleted: 'This comment was deleted.', fragment: 'Referenced section', earlier: 'Earlier guide versions',
    loadMore: 'Load more', loading: 'Loading discussion…', error: 'Couldn’t load the discussion.',
    retry: 'Try again', count: number => `${number} ${number === 1 ? 'comment' : 'comments'}`,
    replies: 'Replies', persistent: 'Persistent discussions', persistentNote: 'Kept across guide versions by the maintainer.', all: 'All discussions', original: 'Original guide version', missing: 'This comment is unavailable.',
    add: 'Add a comment', reply: 'Reply', report: 'Report', name: 'Name (optional)', body: 'Comment',
    identity: 'No account required. Names are not verified.', rootSubmit: 'Post comment',
    replySubmit: 'Post reply', cancel: 'Cancel', posting: 'Posting…',
    rootSuccess: 'Comment posted.', replySuccess: 'Reply posted.',
    emptyBody: 'Enter a comment.', nameLong: 'Name must be 40 characters or fewer.',
    bodyLong: 'Comment must be 2,000 characters or fewer.',
    badHash: 'This section link is too long.', badName: 'Choose another nickname or leave it blank.', reservedName: 'This nickname is reserved. Choose another or leave it blank.', invalidFormat: 'Check the text formatting and try again.',
    verifyWait: 'Complete verification before posting.',
    verifyLoad: 'Verification couldn’t load. Please try again.',
    verifyFailed: 'Verification failed. Please try again.',
    rateLimited: 'You’re posting too quickly. Please wait and try again.',
    postFailed: 'Couldn’t post your comment. Your draft is still here — please try again.',
    postLocked: 'This discussion is locked. Your draft is still here.',
    refreshFailed: 'Your comment was posted, but the discussion couldn’t refresh. Reload the page to see it.',
    verifyRetry: 'Try verification again', refresh: 'Refresh', refreshing: 'Refreshing…',
    reloadFailed: 'Couldn’t refresh the discussion. Existing comments and your draft are still here. Try again.',
    postUnknown: 'Posting result is uncertain. Your draft is still here. Refresh and check for your comment before posting again.',
    confirmUnposted: 'I checked; it was not posted',
    replyTo: name => `Reply to ${name}`, replyingTo: name => `Replying to ${name}`,
    replyHidden: 'Reply to a hidden comment', replyDeleted: 'Reply to a deleted comment',
    replyMissing: 'Reply to an unavailable comment',
    replyUnavailable: 'This reply target is no longer available. Your draft is still here. Refresh to check its status.',
  } : {
    title: '讨论', explainer: '评论和回复会公开显示。',
    current: '当前攻略版本', empty: '这个版本还没有评论。',
    locked: '此讨论已锁定；现有评论仍可查看。', guest: '访客',
    maintainer: '维护者', pinned: '置顶', hidden: '此评论已由维护者隐藏。',
    deleted: '此评论已删除。', fragment: '对应段落', earlier: '较早的攻略版本',
    loadMore: '加载更多', loading: '正在加载讨论…', error: '无法加载讨论。',
    retry: '重试', count: number => `${number} 条评论`, replies: '回复', persistent: '长期讨论', persistentNote: '由维护者保留，跨攻略版本显示。', all: '全站讨论', original: '最初攻略版本', missing: '此评论当前不可用。',
    add: '发表评论', reply: '回复', report: '举报', name: '昵称（可选）', body: '评论',
    identity: '无需注册，昵称可以重复。', rootSubmit: '发表评论',
    replySubmit: '发布回复', cancel: '取消', posting: '正在发布…',
    rootSuccess: '评论已发布。', replySuccess: '回复已发布。',
    emptyBody: '请输入评论内容。', nameLong: '昵称不能超过 40 个字符。',
    bodyLong: '评论不能超过 2,000 个字符。',
    badHash: '对应段落链接过长。', badName: '请换个昵称或留空。', reservedName: '这个昵称已保留，请换个昵称或留空。', invalidFormat: '文字格式未被接受，请检查格式后重试。',
    verifyWait: '请先完成验证，再发布评论。',
    verifyLoad: '验证组件无法加载，请重试。',
    verifyFailed: '验证失败，请重试。',
    rateLimited: '提交过于频繁，请稍后再试。',
    postFailed: '评论未能发布。草稿仍然保留，请重试。',
    postLocked: '此讨论已锁定；你的草稿仍然保留。',
    refreshFailed: '评论已发布，但讨论区未能刷新。重新加载页面即可查看。',
    verifyRetry: '重试验证', refresh: '刷新', refreshing: '正在刷新…',
    reloadFailed: '讨论刷新失败；已有评论和草稿仍然保留，请重试。',
    postUnknown: '发布结果不确定，草稿仍然保留。请先刷新核对评论是否已发布，再决定是否重新提交。',
    confirmUnposted: '已核对，确认未发布',
    replyTo: name => `回复 ${name}`, replyingTo: name => `正在回复 ${name}`,
    replyHidden: '回复已隐藏的评论', replyDeleted: '回复已删除的评论',
    replyMissing: '回复当前不可用的评论',
    replyUnavailable: '当前回复对象已不可用，草稿仍然保留。请刷新核对其状态。',
  };
  const reactionWords = context.locale === 'en' ? {
    label: 'Emoji reactions', add: 'Add a reaction', choices: 'Choose a reaction', selected: 'selected',
    loading: 'Loading reactions…', failed: 'Reactions couldn’t load. Try again.',
    writeFailed: 'Reaction couldn’t be saved. Try again.', rate: 'Too many reactions. Wait a moment and try again.',
    unknown: 'Reaction result is uncertain. Check its current state before trying again.',
    storage: 'Reactions are read-only because browser storage is unavailable.', retry: 'Refresh reactions',
    names: { like: 'Helpful', heart: 'Love', smile: 'Happy', celebrate: 'Celebrate', thinking: 'Thinking', sad: 'Sad / Sympathy', surprised:'Surprised', thanks:'Thank you' },
  } : {
    label: '表情反应', add: '添加表情反应', choices: '选择表情', selected: '已选',
    loading: '正在读取表情…', failed: '表情读取失败，请重试。', writeFailed: '表情未能保存，请重试。',
    rate: '表情操作过于频繁，请稍后再试。', unknown: '表情操作结果不确定，请先核对当前状态再操作。',
    storage: '浏览器存储不可用，表情仅供查看。', retry: '刷新表情',
    names: { like: '赞同、有帮助', heart: '喜欢', smile: '开心、友善', celebrate: '庆祝', thinking: '思考、保留意见', sad: '难过、共情', surprised:'惊讶、原来如此', thanks:'感谢' },
  };
  const subscriptionWords = context.locale === 'en' ? {
    optIn: 'Email me when someone replies directly to this comment', email: 'Email (private)',
    help: 'Optional and private. Verify within 24 hours; the subscription lasts 365 days after verification. The first subscription email cannot be changed. Cancel from any subscription email. This choice stays only in this tab.',
    title: 'Email updates for your posted comment', sending: 'Your comment is posted. Requesting a verification email…',
    invalid: 'Your comment is posted. Enter a valid email to request verification; do not post again.',
    unavailable: 'Your comment is posted. Email subscriptions are unavailable. You can retry only the subscription.',
    failed: 'The verification email request failed. Your comment is already posted.',
    rate: 'Too many email requests. Wait before retrying the subscription; your comment is posted.',
    fixed: 'The subscription email is fixed and cannot be replaced. Check its status.',
    unknown: 'The email request result is uncertain. Check its status before retrying. Your comment is already posted.',
    statusFailed: 'Couldn’t check the private subscription status. Try checking again; do not repost your comment.',
    noProof: 'Your comment is posted, but email updates could not be linked to it. Do not repost your comment.',
    retry: 'Request verification email', check: 'Check subscription status', checking: 'Checking subscription status…',
    states: {
      not_requested: 'No verification email has been requested. Your comment is already posted.',
      verification_pending: 'The email service accepted the verification request. Delivery is not confirmed; the subscription is not active until you verify.',
      verification_failed: 'The verification email request failed. Your comment is already posted.',
      verification_unknown: 'The email request result is uncertain. Check its status before retrying; do not repost your comment.',
      active: 'Email verified. You are subscribed to direct replies to this comment. Cancel using the link in a subscription email.',
      cancelled: 'This email subscription was cancelled and cannot be restarted for this comment.',
      expired: 'This email subscription expired and cannot be restarted for this comment.',
    },
  } : {
    optIn: '有人直接回复这条评论时，通过邮件通知我', email: '邮箱（仅私下使用）',
    help: '可选，邮箱不会公开。须在 24 小时内验证，验证后有效 365 天；首次订阅邮箱不能更换，可随时通过邮件退订。此选择仅保留在当前标签页。',
    title: '已发布评论的邮件订阅', sending: '评论已发布，正在请求验证邮件…',
    invalid: '评论已发布。请输入有效邮箱来请求验证，无需再次发表评论。',
    unavailable: '评论已发布，邮件订阅暂不可用。可以只重试订阅。',
    failed: '验证邮件请求失败；评论已经发布。', rate: '邮件请求过于频繁，请稍后只重试订阅；评论已经发布。',
    fixed: '订阅邮箱已固定，不能更换。请核对订阅状态。',
    unknown: '邮件请求结果不确定。请先核对订阅状态，再决定是否重试；评论已经发布。',
    statusFailed: '无法核对私有订阅状态，请再次核对；无需重新发表评论。',
    noProof: '评论已发布，但邮件订阅无法关联到这条评论。无需重新发表评论。',
    retry: '请求验证邮件', check: '核对订阅状态', checking: '正在核对订阅状态…',
    states: {
      not_requested: '尚未请求验证邮件；评论已经发布。',
      verification_pending: '邮件服务已接受验证请求，尚不能确认送达；验证邮箱后订阅才会生效。',
      verification_failed: '验证邮件请求失败；评论已经发布。',
      verification_unknown: '邮件请求结果不确定，请先核对订阅状态；无需重新发表评论。',
      active: '邮箱已验证，将通知你对这条评论的直接回复。可通过订阅邮件中的链接退订。',
      cancelled: '此邮件订阅已取消，不能为这条评论重新订阅。', expired: '此邮件订阅已过期，不能为这条评论重新订阅。',
    },
  };
  const dateFormat = new Intl.DateTimeFormat(context.locale, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const make = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  };

  const section = make('section', 'jd-discussion');
  const compact = runtime.transport.compact === true;
  if (compact) section.classList.add('jd-compact');
  section.setAttribute('aria-labelledby', 'jd-discussion-title');
  const characters = context.pageKey === 'background.characters';
  const heading = make('h2', '', characters ? '人物与剧情讨论' : runtime.weekTitles?.[context.pageKey] ? runtime.weekTitles[context.pageKey] + ' 讨论' : words.title);
  heading.id = 'jd-discussion-title';
  const headingRow = make('div', 'jd-discussion-heading');
  const hubLink = make('a', 'jd-discussion-hub-link', words.all);
  hubLink.href = (context.locale === 'en' ? '/en/' : '/') + 'discussions.html';
  const refresh = make('button', 'jd-discussion-action jd-discussion-refresh', words.refresh);
  refresh.type = 'button';
  headingRow.append(heading, refresh, hubLink);
  const day = runtime.weekTitles?.[context.pageKey] && Number(context.pagePath.match(/\/d(\d+)/)?.[1]);
  const explainer = make('p', 'jd-discussion-explainer', day ? '每日攻略与当天午休合并显示。日期表示留言来源，内容可能涉及后续剧情。' :
    characters ? '欢迎聊聊角色和他们之间的关系。涉及后续剧情或结局时，请加上剧透提醒。' : words.explainer);
  const versionContext = make('p', 'jd-discussion-version', `${words.current} · ${context.guideVersion}`);
  const status = make('div', 'jd-discussion-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const postNotice = make('div', 'jd-discussion-post-notice');
  postNotice.setAttribute('role', 'status');
  postNotice.setAttribute('aria-live', 'polite');
  postNotice.tabIndex = -1;
  const subscriptionResults = make('div', 'jd-discussion-subscription-results');
  const lockedNotice = make('p', 'jd-discussion-locked', words.locked);
  lockedNotice.hidden = true;
  const rootAction = make('button', 'jd-discussion-action jd-discussion-add', words.add);
  rootAction.type = 'button'; rootAction.hidden = true;
  const composerHost = make('div', 'jd-discussion-composer-host');
  composerHost.hidden = true;
  const comments = make('div', 'jd-discussion-comments');
  const { categories, spoilers, supportsLabels } = runtime;
  const tools = make('div', 'jd-discussion-tools');
  const filter = make('select', 'jd-discussion-input jd-category-filter');
  filter.setAttribute('aria-label', '筛选讨论分类');
  runtime.categoryOptions(filter, true);
  const views = make('div', 'jd-discussion-views');
  views.hidden = true;
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', '按留言来源查看');
  const today = make('button'), week = make('button');
  today.type = week.type = 'button';
  views.append(today, week);
  tools.append(views);
  if (supportsLabels) tools.append(filter);
  const featured = runtime.featuredFilter(tools);
  window.__jdBadges?.visibility(tools);
  const more = make('button', 'jd-discussion-action', words.loadMore);
  more.type = 'button'; more.hidden = true;
  const tailBar = make('div','jd-root-tail');
  const rootCount = make('span','jd-page-count');
  rootCount.setAttribute('role','status');
  more.classList.add('jd-root-more');
  tailBar.append(rootCount,more);
  const versions = make('section', 'jd-discussion-versions');
  versions.hidden = true;
  const versionsTitle = make('h3', '', words.earlier);
  const versionButtons = make('div', 'jd-discussion-version-buttons');
  versions.append(versionsTitle, versionButtons);
  const persistent = make('section', 'jd-discussion-persistent'); persistent.hidden = true;
  const persistentHeading = make('h3', '', words.persistent);
  const persistentNote = make('p', 'jd-discussion-explainer', words.persistentNote);
  const persistentComments = make('div', 'jd-discussion-persistent-comments');
  const persistentMore = make('button', 'jd-discussion-action', words.loadMore);
  persistentMore.type = 'button'; persistentMore.hidden = true;
  persistent.append(persistentHeading, persistentNote, persistentComments, persistentMore);
  section.append(headingRow, ...(day || characters ? [explainer] : []), persistent, versionContext, status, postNotice, subscriptionResults, lockedNotice,
    rootAction, composerHost, tools, comments, tailBar, versions);
  mount.append(section);window.route19?.('launch',section);
  mount.hidden = false;

  const remoteMode = runtime.mode === 'staging' || runtime.mode === 'production';
  const writeEnabled = (remoteMode || (runtime.mode === 'fixture' && runtime.transport.fixtureCanWrite === true)) && typeof runtime.transport.postComment === 'function';
  const subscriptionEnabled = writeEnabled && typeof runtime.transport.enrollSubscription === 'function' &&
    typeof runtime.transport.readSubscriptionStatus === 'function';
  const reportEnabled = (remoteMode || (runtime.mode === 'fixture' && runtime.transport.fixtureCanWrite === true)) && typeof runtime.transport.sendFeedback === 'function';
  const state = { persistent: null, activeVersion: context.guideVersion, pages: new Map(), index: [], pending: false,
    drafts: new Map(), uncertainTargets: new Set(), activeTarget: null, activeReplyRootId: null, replyUnavailable: false, opener: null, posting: false, threadLocked: false };
  const requestFor = (guideVersion, cursor = null, section = 'current') => ({
    site: context.site, locale: context.locale, pageKey: context.pageKey, guideVersion, cursor, section,
    ...(compact && day && section === 'current' ? {sourceDay: day} : {}),
  });
  const read = async (guideVersion, cursor, section = 'current') => {
    const request = requestFor(guideVersion, cursor, section);
    if (request.sourceDay && !weekly && !cursor) request.dayOnly = 1;
    const response = await runtime.transport.readDiscussion(request);
    if (response?.ok !== true || !response.thread || !Array.isArray(response.currentVersion?.comments) ||
        response.currentVersion.guideVersion !== guideVersion || !Array.isArray(response.earlierVersions)) {
      throw Error('INVALID_DISCUSSION_RESPONSE');
    }
    return response;
  };
  // Reactions have their own cache, identity and errors. They never reject comment operations.
  const version = runtime.transport.reactionVersion;
  const reactionProtocol = [2,3].includes(version) ? { reactionVersion: version } : {};
  const reactionTypes = ['like', 'heart', 'smile', 'celebrate', 'thinking'];
  if (reactionProtocol.reactionVersion) reactionTypes.push('sad');
  if (version === 3) reactionTypes.push('surprised','thanks');
  const reactionEmoji = { like: '👍', heart: '❤️', smile: '😄', celebrate: '🎉', thinking: '🤔', sad: '😢', surprised:'😮', thanks:'🙏' };
  const reactionReadEnabled = typeof runtime.transport.readReactions === 'function';
  const reactionWriteEnabled = reactionReadEnabled && typeof runtime.transport.setReaction === 'function';
  const visitorStorageKey = 'carambi.jurodo.reactionVisitorId';
  const reactionCache = new Map();
  // Epoch is only for view/identity changes; each comment independently owns its latest read token.
  let reactionEpoch = 0, reactionReadSerial = 0, reactionScheduled = false, reactionMenuId = null;
  let reactionVisitor, reactionStorageAvailable = false;
  const reactionEntry = id => {
    if (!reactionCache.has(id)) reactionCache.set(id, { data: null, pending: false, unknown: false,
      error: '', revision: 0, readToken: null });
    return reactionCache.get(id);
  };
  function visitorId() {
    let id = null;
    try {
      id = localStorage.getItem(visitorStorageKey);
      if (!/^[0-9a-f]{64}$/.test(id ?? '')) {
        const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
        id = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
        localStorage.setItem(visitorStorageKey, id);
        if (localStorage.getItem(visitorStorageKey) !== id) throw Error('STORAGE_UNAVAILABLE');
      }
      reactionStorageAvailable = true;
    } catch { id = null; reactionStorageAvailable = false; }
    if (id !== reactionVisitor) {
      reactionVisitor = id; reactionEpoch++;
      for (const entry of reactionCache.values()) {
        // Keep public counts; selected/eligibility belong to the current stored identity.
        if (entry.data) entry.data = { ...entry.data, selected: [], canReact: false };
        entry.revision++; entry.unknown = false;
      }
    }
    return id;
  }
  function validReaction(row) {
    return row && typeof row.commentId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.commentId) &&
      typeof row.canReact === 'boolean' && row.counts && Object.keys(row.counts).length === reactionTypes.length &&
      reactionTypes.every(type => Number.isSafeInteger(row.counts[type]) && row.counts[type] >= 0) &&
      Array.isArray(row.selected) && new Set(row.selected).size === row.selected.length &&
      row.selected.every(type => reactionTypes.includes(type));
  }
  function reactionIds() {
    return [...section.querySelectorAll('.jd-discussion-reactions')].filter(p=>p.getClientRects().length).map(panel => panel.dataset.commentId);
  }
  function closeReactionMenu(restoreFocus = false) {
    const id = reactionMenuId; reactionMenuId = null;
    if (!id) return;
    updateReactionPanels(id);
    if (restoreFocus) section.querySelector(`.jd-discussion-reactions[data-comment-id="${id}"] .jd-discussion-reaction-add`)?.focus({ preventScroll: true });
  }
  function reactionPanel(id) {
    const panel = make('div', 'jd-discussion-reactions');
    panel.dataset.commentId = id;
    panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', reactionWords.label);
    fillReactionPanel(panel);
    return panel;
  }
  function fillReactionPanel(panel) {
    const id = panel.dataset.commentId, entry = reactionEntry(id), data = entry.data;
    const focus = panel.contains(document.activeElement) ? document.activeElement : null;
    const desiredFocus = focus?.dataset.reactionType || (focus?.classList.contains('jd-discussion-reaction-add') ? 'add' : focus?.classList.contains('jd-discussion-reaction-retry') ? 'retry' : null) || (document.activeElement === panel ? panel.dataset.focusControl : null);
    delete panel.dataset.focusControl;
    panel.replaceChildren();
    panel.setAttribute('aria-busy', String(entry.pending || entry.readToken !== null));
    const disabled = !reactionWriteEnabled || !reactionStorageAvailable || data?.canReact !== true || entry.pending || entry.unknown || entry.readToken !== null;
    const chips = make('div', 'jd-discussion-reaction-chips');
    function button(type, menu) {
      const selected = data?.selected.includes(type) === true;
      const count = data?.counts[type] ?? 0;
      const node = make('button', 'jd-discussion-reaction', `${reactionEmoji[type]}${menu ? '' : ` ${count}`}${selected ? ' ✓' : ''}`);
      node.type = 'button'; node.dataset.reactionType = type;
      node.setAttribute('aria-pressed', String(selected));
      node.setAttribute('aria-label', `${reactionWords.names[type]} · ${count}${selected ? ` · ${reactionWords.selected}` : ''}`);
      node.disabled = disabled;
      node.addEventListener('click', () => {
        // Touch browsers need explicit focus before the pending panel replaces the button.
        node.focus({ preventScroll: true }); changeReaction(id, type);
      });
      return node;
    }
    for (const type of reactionTypes) if ((data?.counts[type] ?? 0) > 0) chips.append(button(type, false));
    const add = make('button', 'jd-discussion-reaction-add', '＋'); add.type = 'button';
    add.setAttribute('aria-label', reactionWords.add); add.setAttribute('aria-expanded', String(reactionMenuId === id));
    add.setAttribute('aria-controls', `jd-reaction-menu-${id}`); add.disabled = disabled;
    add.addEventListener('click', () => {
      if (reactionMenuId === id) { closeReactionMenu(true); return; }
      closeReactionMenu(); reactionMenuId = id; updateReactionPanels(id);
      section.querySelector(`#jd-reaction-menu-${id} button`)?.focus({ preventScroll: true });
    });
    chips.append(add); panel.append(chips);
    const menu = make('div', 'jd-discussion-reaction-menu'); menu.id = `jd-reaction-menu-${id}`;
    menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', reactionWords.choices); menu.hidden = reactionMenuId !== id;
    if (reactionTypes.length === 8) menu.classList.add('jd-eight');
    for (const type of reactionTypes) menu.append(button(type, true));
    menu.addEventListener('keydown', event => {
      const buttons = [...menu.querySelectorAll('button')]; const index = buttons.indexOf(document.activeElement);
      const step = buttons.length === 8 ? 4 : 1;
      const delta = { ArrowRight:1, ArrowLeft:-1, ArrowDown:step, ArrowUp:-step }[event.key];
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 :
        delta ? (index + delta + buttons.length) % buttons.length : null;
      if (next !== null) { event.preventDefault(); buttons[next].focus(); }
    });
    panel.append(menu);
    const notice = make('div', 'jd-discussion-reaction-status'); notice.setAttribute('role', 'status'); notice.setAttribute('aria-live', 'polite');
    const text = entry.unknown ? reactionWords.unknown : entry.error || (!reactionStorageAvailable ? reactionWords.storage : !data ? reactionWords.loading : '');
    if (text) notice.append(make('span', '', text));
    if (entry.error || entry.unknown || !reactionStorageAvailable) {
      const retry = make('button', 'jd-discussion-reaction-retry', reactionWords.retry); retry.type = 'button';
      retry.disabled = entry.pending || entry.readToken !== null;
      retry.addEventListener('click', () => readReactions([id])); notice.append(retry);
    }
    panel.append(notice);
    if (!menu.hidden) { positionReactionMenu(); queueMicrotask(positionReactionMenu); }
    if (desiredFocus) {
      const selector = desiredFocus === 'add' ? '.jd-discussion-reaction-add' : desiredFocus === 'retry' ? '.jd-discussion-reaction-retry' : `${reactionMenuId === id ? '.jd-discussion-reaction-menu' : '.jd-discussion-reaction-chips'} [data-reaction-type="${desiredFocus}"]`;
      const control = panel.querySelector(selector) || add;
      if (!control.disabled) control.focus({ preventScroll: true });
      else { panel.tabIndex = -1; panel.dataset.focusControl = desiredFocus; panel.focus({ preventScroll: true }); }
    }
  }
  // Only geometry: keep the picker near + without growing or clipping the comment tree.
  function positionReactionMenu() {
    if (!reactionMenuId) return;
    const panel = section.querySelector(`.jd-discussion-reactions[data-comment-id="${reactionMenuId}"]`);
    const add = panel?.querySelector('.jd-discussion-reaction-add');
    const menu = panel?.querySelector('.jd-discussion-reaction-menu');
    if (!add?.isConnected || !menu || menu.hidden) return;
    const viewport = window.visualViewport;
    const leftEdge = (viewport?.offsetLeft ?? 0) + 8, topEdge = (viewport?.offsetTop ?? 0) + 8;
    const rightEdge = leftEdge + (viewport?.width ?? innerWidth) - 16;
    const bottomEdge = topEdge + (viewport?.height ?? innerHeight) - 16;
    menu.style.maxWidth = `${Math.max(44, rightEdge - leftEdge)}px`;
    const anchor = add.getBoundingClientRect(), bounds = menu.getBoundingClientRect();
    const toolbar = panel.closest('.jd-discussion-actions')?.getBoundingClientRect() ?? anchor;
    const below = Math.max(anchor.bottom, toolbar.bottom) + 6;
    const top = below + bounds.height <= bottomEdge ? below : Math.min(anchor.top, toolbar.top) - bounds.height - 6;
    menu.style.left = `${Math.max(leftEdge, Math.min(anchor.left, rightEdge - bounds.width))}px`;
    menu.style.top = `${Math.max(topEdge, Math.min(top, bottomEdge - bounds.height))}px`;
  }
  window.addEventListener('scroll', positionReactionMenu, true);
  window.addEventListener('resize', positionReactionMenu);
  window.visualViewport?.addEventListener('resize', positionReactionMenu);
  window.visualViewport?.addEventListener('scroll', positionReactionMenu);
  function updateReactionPanels(id) {
    section.querySelectorAll('.jd-discussion-reactions').forEach(panel => {
      if (!id || panel.dataset.commentId === id) fillReactionPanel(panel);
    });
  }
  async function readReactions(ids = reactionIds()) {
    if (!reactionReadEnabled) return;
    const visitor = visitorId(), generation = reactionEpoch;
    const token = ++reactionReadSerial;
    ids = [...new Set(ids)].filter(id => !reactionEntry(id).pending);
    const batches = []; for (let offset = 0; offset < ids.length; offset += 50) batches.push(ids.slice(offset, offset + 50));
    await Promise.all(batches.map(async commentIds => {
      const revisions = new Map(commentIds.map(id => [id, reactionEntry(id).revision]));
      commentIds.forEach(id => { reactionEntry(id).readToken = token; }); updateReactionPanels();
      try {
        const request = { ...reactionProtocol, pageKey: context.pageKey, locale: context.locale, commentIds };
        if (visitor) request.visitorId = visitor;
        const response = await runtime.transport.readReactions(request);
        if (response?.ok !== true || !Array.isArray(response.reactions) || response.reactions.length !== commentIds.length ||
            new Set(response.reactions.map(row => row?.commentId)).size !== commentIds.length ||
            !response.reactions.every(row => validReaction(row) && commentIds.includes(row.commentId))) throw Error('INVALID_REACTIONS');
        if (generation !== reactionEpoch || visitor !== reactionVisitor) return;
        for (const row of response.reactions) {
          const entry = reactionEntry(row.commentId);
          if (entry.pending || entry.readToken !== token || entry.revision !== revisions.get(row.commentId)) continue;
          entry.epoch = generation; entry.data = { commentId: row.commentId, counts: { ...row.counts }, selected: [...row.selected], canReact: row.canReact };
          entry.error = ''; entry.unknown = false;
        }
      } catch {
        if (generation === reactionEpoch) for (const id of commentIds) {
          const entry = reactionEntry(id);
          if (!entry.pending && entry.readToken === token && entry.revision === revisions.get(id)) entry.error = reactionWords.failed;
        }
      } finally {
        commentIds.forEach(id => { const entry = reactionEntry(id); if (entry.readToken === token) {
          entry.readToken = null;
          if (!entry.data && generation !== reactionEpoch && !entry.error) entry.error = reactionWords.failed;
        } });
        updateReactionPanels();
      }
    }));
  }
  function scheduleReactions() {
    if (!reactionReadEnabled || reactionScheduled) return;
    reactionScheduled = true;
    queueMicrotask(() => { reactionScheduled = false;
      visitorId();
      const ids = reactionIds().filter(id=>{
        const item = reactionEntry(id);
        return !item.readToken && !item.pending && !item.error && (!item.data || item.epoch!==reactionEpoch);
      });
      if (ids.length) readReactions(ids); });
  }
  async function changeReaction(id, type) {
    const entry = reactionEntry(id), previousVisitor = reactionVisitor, visitor = visitorId();
    if (visitor !== previousVisitor) { await readReactions([id]); return; }
    if (!visitor || !reactionWriteEnabled || entry.data?.canReact !== true || entry.pending || entry.unknown || entry.readToken !== null) {
      updateReactionPanels(id); return;
    }
    const intent = entry.data.selected.includes(type) ? 'remove' : 'add';
    entry.pending = true; entry.error = ''; const revision = ++entry.revision; const generation = reactionEpoch;
    closeReactionMenu(); updateReactionPanels(id);
    try {
      const response = await runtime.transport.setReaction({ ...reactionProtocol, pageKey: context.pageKey, locale: context.locale, commentId: id, type, visitorId: visitor, intent });
      if (response?.ok !== true || !validReaction(response.reaction) || response.reaction.commentId !== id) throw Error('INVALID_REACTION');
      if (entry.revision === revision && visitor === reactionVisitor) {
        entry.data = { commentId: id, counts: { ...response.reaction.counts }, selected: [...response.reaction.selected],
          canReact: generation === reactionEpoch && response.reaction.canReact };
        entry.unknown = false;
      }
    } catch (error) {
      if (entry.revision === revision && visitor === reactionVisitor) {
        const known = typeof error?.outcomeUnknown === 'boolean' ? !error.outcomeUnknown :
          ['RATE_LIMITED', 'THREAD_LOCKED', 'NOT_REACTABLE', 'VALIDATION_FAILED'].includes(error?.code);
        entry.unknown = !known;
        if (error?.notReactable || ['THREAD_LOCKED', 'NOT_REACTABLE'].includes(error?.code))
          entry.data = { ...entry.data, canReact: false };
        entry.error = error?.code === 'RATE_LIMITED' ? reactionWords.rate : reactionWords.writeFailed;
      }
    } finally {
      entry.pending = false; updateReactionPanels(id);
      // Unknown writes are reconciled only by a read. Never repeat the write automatically.
      if (entry.unknown || entry.data?.canReact === false || visitor !== reactionVisitor || generation !== reactionEpoch) await readReactions([id]);
    }
  }
  section.addEventListener('keydown', event => {
    if (event.key === 'Escape' && reactionMenuId) { event.preventDefault(); closeReactionMenu(true); }
  });
  document.addEventListener('pointerdown', event => {
    if (reactionMenuId && !event.target.closest('.jd-discussion-reactions')) closeReactionMenu();
  });

  function message(kind, retry, errorText = words.error) {
    status.replaceChildren();
    if (!kind) return;
    status.append(make('span', '', kind === 'loading' ? words.loading : errorText));
    if (kind === 'error') {
      const button = make('button', 'jd-discussion-action', words.retry);
      button.type = 'button';
      button.addEventListener('click', retry);
      status.append(button);
    }
  }
  function readError(error, retry, fallback) {
    message('error', retry, error?.name === 'AbortError' ? '讨论加载超时，请重试。' : fallback);
  }
  function busy(value) {
    state.pending = value;
    comments.setAttribute('aria-busy', String(value));
    more.disabled = persistentMore.disabled = value || state.posting;
    refresh.disabled = value || state.posting;
    rootAction.disabled = value || state.posting;
    updateSubmit();
    section.querySelectorAll('.jd-discussion-reply-action').forEach(button => { button.disabled = value || state.posting; });
    versionButtons.querySelectorAll('button').forEach(button => { button.disabled = value || state.posting; });
    if (!value) replayLocation();
  }
  function dateTime(value) {
    const time = make('time', 'jd-discussion-time');
    time.dateTime = value;
    const date = new Date(value);
    time.textContent = Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
    const minutes = Math.floor((Date.now() - date) / 60000);
    if (compact && minutes >= 0 && minutes < 10080) {
      const full = time.textContent;
      const short = minutes < 1 ? '刚刚' : minutes < 60 ? minutes+' 分钟前' :
        minutes < 1440 ? Math.floor(minutes/60)+' 小时前' : Math.floor(minutes/1440)+' 天前';
      const toggle = make('button','jd-time-toggle',short);
      toggle.type = 'button';
      toggle.title = full;
      toggle.setAttribute('aria-label','发布时间 ' + full);
      toggle.onclick = () => { toggle.textContent = toggle.textContent === short ? full : short; };
      time.replaceChildren(toggle);
    }
    return time;
  }
  // Keep raw pages/seen IDs/cursors intact; project only the public display tree.
  function projectRoots(roots) {
    return roots.flatMap(root => {
      if (Number.isInteger(root.replyCount)) return root.status==='published' || root.publishedReplies ? [root] : [];
      // Keep anonymous context only when this tree still has published content.
      if (root.status !== 'published' && !(root.replies ?? []).some(reply => reply.status === 'published')) return [];
      const referenced = new Set((root.replies ?? []).filter(reply => reply.status === 'published')
        .map(reply => reply.replyToCommentId).filter(Boolean));
      const replies = (root.replies ?? []).filter(reply => !['deleted','withdrawn'].includes(reply.status) || referenced.has(reply.id));
      return [{ ...root, replies }];
    });
  }
  function visibleCount(page) {
    return projectRoots(page.comments).reduce((count, root) => count + 1 + (root.replyCount ?? root.replies.length), 0);
  }
  function findComment(id) {
    for (const page of [state.persistent, state.pages.get(state.activeVersion)]) {
      for (const root of page?.comments ?? []) {
        const comment = root.id === id ? root : (root.replies ?? []).find(reply => reply.id === id);
        if (comment) return { root, comment };
      }
    }
    return null;
  }
  function canReply(root, comment) {
    return writeEnabled && !state.threadLocked && root.status === 'published' && root.canReply === true &&
      comment.status === 'published' && comment.canReply === true;
  }
  function activeReply() {
    return state.activeTarget?.startsWith('reply:') ? findComment(state.activeTarget.slice(6)) : null;
  }
  const threadTools = runtime.transport.supportsThreadTools === true;
  const author = comment => runtime.authorName(comment, words.guest);
  function quote(target) {
    // Read the current moderated text only. A previous reveal never opts a quote into showing spoilers.
    const text = target.spoiler ? '原文含剧透，引用已隐藏' : target.body.replace(/\s+/g, ' ').trim();
    const chars = Array.from(text);
    return make('span', 'jd-quote-text', chars.length > 64 ? chars.slice(0, 64).join('') + '…' : text);
  }
  function renderReplyReference(comment, root, byId) {
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(comment.replyToCommentId ?? '')) return null;
    const target = comment.replyTo?.id === comment.replyToCommentId ? comment.replyTo : null;
    const original = byId?.get(comment.replyToCommentId);
    const showQuote = original?.status === 'published' && target?.status === 'published';
    const label = target?.status === 'withdrawn' || original?.status === 'withdrawn' ? '回复已撤回的留言' :
      target?.status === 'published' ? words.replyTo(author(showQuote ? original : target)) :
      target?.status === 'hidden' ? words.replyHidden : target?.status === 'deleted' ? words.replyDeleted : words.replyMissing;
    const known = target && ['published', 'hidden', 'deleted', 'withdrawn'].includes(target.status);
    const link = make(known ? 'a' : 'span', 'jd-discussion-reply-reference', `↳ ${label}`);
    if (showQuote) {
      link.classList.add('jd-quote');
      link.append(quote(original));
    }
    link.dataset.replyToCommentId = comment.replyToCommentId;
    if (!known) return link;
    const url = new URL(location.href);
    url.hash = `jd-comment-${comment.replyToCommentId}`;
    if (root.discussionScope === 'persistent') {
      url.searchParams.set('discussionScope', 'persistent'); url.searchParams.delete('discussionVersion');
    } else {
      url.searchParams.delete('discussionScope');
      if (root.guideVersion !== context.guideVersion) url.searchParams.set('discussionVersion', root.guideVersion);
      else url.searchParams.delete('discussionVersion');
    }
    link.href = url.href;
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', link.href);
      followLocation();
    });
    return link;
  }
  // BEGIN SHARED COMMENT BODY DISCLOSURE (generated)
  /* Shared comment disclosure; vendored into each guide's existing discussion UI. */
  function createCommentBodyDisclosure({ make, prefix, locale }) {
    const labels = locale === 'en'
      ? { expand: 'Show more', collapse: 'Show less' }
      : { expand: '展开全文', collapse: '收起全文' };
    // Keep choices across pagination and refresh; measure actual wrapped lines, not characters.
    const expandedIds = new Set();
    const controls = new Map();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
      // Defer layout-affecting updates outside ResizeObserver delivery.
      requestAnimationFrame(() => {
        for (const { target } of entries) controls.get(target)?.update();
      });
    }) : null;
    const collapsedClass = `${prefix}-discussion-body-collapsed`;
    function render(article, comment) {
      const body = make('p', `${prefix}-discussion-body`, comment.body ?? '');
      richText.render(body,comment);
      body.id = `${prefix}-body-${comment.id}`;
      const toggle = make('button', `${prefix}-discussion-body-toggle`);
      toggle.type = 'button'; toggle.hidden = true;
      toggle.setAttribute('aria-controls', body.id);
      const update = () => {
        const expanded = expandedIds.has(comment.id);
        body.classList.toggle(collapsedClass, !expanded);
        const lineHeight = parseFloat(getComputedStyle(body).lineHeight);
        const hidden = !Number.isFinite(lineHeight) || body.scrollHeight <= lineHeight * 5 + 1;
        if (toggle.hidden !== hidden) toggle.hidden = hidden;
        const label = expanded ? labels.collapse : labels.expand;
        if (toggle.textContent !== label) toggle.textContent = label;
        if (toggle.getAttribute('aria-expanded') !== String(expanded)) toggle.setAttribute('aria-expanded', String(expanded));
      };
      toggle.addEventListener('click', () => {
        if (expandedIds.has(comment.id)) {
          expandedIds.delete(comment.id);
          update();
          if (!toggle.hidden) toggle.scrollIntoView({ block: 'nearest' });
        } else {
          expandedIds.add(comment.id);
          update();
        }
      });
      controls.set(body, { update, id: comment.id });
      // Avoid a full-text flash before measuring the mounted content.
      body.classList.toggle(collapsedClass, !expandedIds.has(comment.id));
      article.append(body, toggle);
    }
    function reset() {
      observer?.disconnect();
      controls.clear();
    }
    function refresh() {
      for (const [body, control] of controls) {
        if (!body.isConnected) { observer?.unobserve(body); controls.delete(body); continue; }
        control.update();
        observer?.observe(body);
      }
    }
    function revealTarget(target) {
      const body = target.querySelector(`:scope > .${prefix}-discussion-body`);
      const control = controls.get(body);
      if (control) {
        expandedIds.add(control.id);
        control.update();
      }
    }
    if (!observer) window.addEventListener('resize', refresh);
    return Object.freeze({ render, reset, refresh, revealTarget });
  }
  // END SHARED COMMENT BODY DISCLOSURE
  const bodyDisclosure = createCommentBodyDisclosure({ make, prefix: 'jd', locale: context.locale });
  // Keep every loaded article addressable, even inside a closed day or reply group.
  const opened = new Set();
  let weekly = false;
  function fold(key, label) {
    const box = make('details', 'jd-discussion-fold');
    const summary = make('summary', '', label);
    box.append(summary);
    box.open = opened.has(key);
    summary.addEventListener('click', event => {
      if (box.open && box.contains(composerHost) && !composerHost.hidden) {
        if (state.posting || state.pending) return event.preventDefault();
        closeComposer(false);
      }
    });
    box.addEventListener('toggle', () => {
      if (!box.isConnected) return;
      if (box.open) {
        opened.add(key);
        bodyDisclosure.refresh();
        scheduleReactions();
      } else opened.delete(key);
    });
    return box;
  }
  function showWeek(value) {
    weekly = value; scheduleReactions();
    today.setAttribute('aria-pressed', String(!weekly));
    week.setAttribute('aria-pressed', String(weekly));
    for (const box of comments.querySelectorAll('[data-source-day]')) {
      const current = box.dataset.sourceDay === String(day);
      box.hidden = !weekly && !current;
      box.firstElementChild.hidden = !weekly;
      if (current && !weekly) box.open = true;
    }
    const empty = comments.querySelector('.jd-day-empty');
    if (empty) empty.hidden = weekly;
    const weekEmpty = comments.querySelector('.jd-week-empty');
    if (weekEmpty) weekEmpty.hidden = !weekly;
    if (compact) {
      const partial = comments.querySelector('.jd-day-progress');
      const page = state.pages.get(state.activeVersion);
      more.hidden = !(page?.nextCursor || (weekly && page?.weekDeferred)) ||
        (weekly ? week : today).dataset.complete === 'true';
      rootCount.textContent = (weekly ? week : today).dataset.progress;
      more.textContent = weekly ? '加载更多本周讨论' : '加载更多 D' + day + ' 讨论';
      if (partial) {
        partial.hidden = more.hidden;
        partial.textContent = (weekly ? week : today).dataset.progress;
      }
    }
  }
  for (const button of [today, week]) button.addEventListener('click', async () => {
    if (state.pending || state.posting) return;
    if (button === today && composerHost.closest('[data-source-day]')?.dataset.sourceDay !== String(day)
        && comments.contains(composerHost)) closeComposer(false);
    showWeek(button === week);
    if (weekly && state.pages.get(state.activeVersion)?.weekDeferred && !more.hidden) await loadMore();
    bodyDisclosure.refresh();
    revealFirstMatch();
  });
  function revealComment(target) {
    if (target.closest('[data-source-day][hidden]')) showWeek(true);
    for (let p = target.parentElement; p && p !== section; p = p.parentElement) {
      if (p.tagName === 'DETAILS') p.open = true;
    }
    bodyDisclosure.refresh();
  }
  function renderDays(roots, page, display) {
    const partial = page.nextCursor || page.weekDeferred;
    const groups = new Map();
    for (const root of roots) {
      if (root.pinnedAt && root.authorKind === 'maintainer') {
        comments.append(display(root));
        continue;
      }
      const ref = runtime.decodeSource(root.pageHash);
      const source = ref ? Number(ref.href.match(/\/d(\d+)/)[1]) : 0;
      if (!groups.has(source)) groups.set(source, []);
      groups.get(source).push(root);
    }
    const loadedDay = groups.get(day)?.length ?? 0;
    const loadedWeek = [...groups.values()].reduce((n, items) => n + items.length, 0);
    const counts = partial && Array.isArray(page.dayTotals) ? page.dayTotals.filter(matchesCategory) : null;
    const count = counts ? counts.reduce((n, row) => n + (row.day === day ? row.count : 0), 0) : loadedDay;
    const total = counts ? counts.reduce((n, row) => n + row.count, 0) : loadedWeek;
    const suffix = partial ? '（已加载）' : '';
    for (const [button, label, loaded, size] of [[today,'来自 D'+day,loadedDay,count],[week,'本周全部',loadedWeek,total]]) {
      const unknown = partial && !counts;
      button.textContent = label + ' · ' + (unknown ? (loaded ? loaded + '+' : '待加载') : size);
      button.dataset.complete = String(!unknown && loaded >= size);
      button.dataset.progress = unknown ? '以上数量仅统计已加载的讨论。' : '已加载 ' + loaded + ' / ' + size + ' 条讨论';
    }
    views.hidden = !total && !partial && !filter.value && !featured.checked;
    const emptyReason = filter.value || featured.checked ? '暂无符合筛选条件的讨论。' : '暂无留言。';
    if (!count) comments.append(make('p','jd-discussion-empty jd-day-empty', partial && !counts ?
      '已加载的讨论中还没有来自 D' + day + ' 的匹配留言，可继续加载。' :
      'D' + day + ' ' + emptyReason + (total ? '切换到「本周全部」可查看其他日期的 ' + total + ' 条讨论。' : '')));
    if (!total && (filter.value || featured.checked)) comments.append(make('p','jd-discussion-empty jd-week-empty',
      partial && !counts ? '已加载的讨论中暂无匹配留言，可继续加载。' : '本周暂无符合筛选条件的讨论。'));
    for (const [source, items] of [...groups].sort(([a], [b]) => (a || 99) - (b || 99))) {
      const key = state.activeVersion + ':' + source;
      const box = fold(key, (source ? 'D' + source : '未标注日期') + ' · ' + items.length + ' 条讨论' + suffix);
      box.dataset.sourceDay = source;
      items.forEach(root => box.append(display(root)));
      comments.append(box);
    }
    more.textContent = '加载更多本周讨论';
    views.setAttribute('aria-label', partial && !counts ? '按留言来源查看，仅统计已加载的讨论' : '按留言来源查看');
    if (partial) comments.append(make('p', 'jd-discussion-explainer jd-day-progress', '以上数量仅统计已加载的讨论。'));
    showWeek(weekly);
  }
  // A direct link may unfold a date and a reply list, never a spoiler.
  const revealed = new Map();
  function renderBody(article, comment) {
    if (revealed.get(comment.id) !== comment.spoiler) revealed.delete(comment.id);
    if (!comment.spoiler) return bodyDisclosure.render(article, comment);
    const box = make('div', 'jd-spoiler');
    const toggle = make('button', 'jd-spoiler-toggle');
    toggle.type = 'button';
    const content = make('div', 'jd-spoiler-content');
    content.id = 'jd-spoiler-' + comment.id;
    toggle.setAttribute('aria-controls', content.id);
    const label = Object.hasOwn(spoilers, comment.spoiler) ? spoilers[comment.spoiler] : '剧透';
    toggle.append(make('strong', '', '涉及' + label), make('span'));
    function display(open) {
      toggle.lastChild.textContent = open ? '收起内容' : '查看内容';
      toggle.setAttribute('aria-expanded', String(open));
      content.hidden = !open;
      // Only attach the actual text following a deliberate reveal.
      if (!content.firstChild && open) bodyDisclosure.render(content, comment);
      else if (content.firstChild) { content.firstChild.textContent = open ? comment.body : ''; if(open)richText.render(content.firstChild,comment); }
    }
    toggle.addEventListener('click', () => {
      if (content.hidden) revealed.set(comment.id, comment.spoiler);
      else revealed.delete(comment.id);
      display(revealed.has(comment.id));
      bodyDisclosure.refresh();
    });
    display(revealed.has(comment.id));
    box.append(toggle, content);
    article.append(box);
  }
  function groupActions(actions) {
    const secondary = actions.querySelectorAll('[data-action="withdraw"], .jd-discussion-report-action');
    if (!secondary.length) return;
    const details = make('details','jd-more-actions');
    const summary = make('summary','','•••');
    summary.setAttribute('aria-label','更多操作');
    const panel = make('div');
    panel.append(...secondary);
    details.append(summary,panel);
    actions.append(details);
    details.onkeydown = event => {
      if (event.key === 'Escape') { details.open = false; summary.focus(); }
    };
    details.onfocusout = event => {
      if (!details.contains(event.relatedTarget)) details.open = false;
    };
    // WebKit moves focus from the summary to the article on button press.
    // Keep the panel mounted until its button receives the click.
    panel.onmousedown = event => {
      if (event.button === 0 && event.target.closest('button')) event.preventDefault();
    };
    panel.onclick = () => { details.open = false; };
  }
  function renderComment(comment, isRoot, root = comment, byId = null) {
    const article = make('article', isRoot ? 'jd-discussion-comment' : 'jd-discussion-reply');
    article.dataset.commentId = comment.id;
    article.id = `jd-comment-${comment.id}`;
    article.tabIndex = -1;
    if (isRoot && comment.linked) article.append(make('div','jd-reply-gap','链接指向的讨论'));
    const published = comment.status === 'published';
    if (published) {
      const meta = make('div', 'jd-discussion-meta');
      if (isRoot && comment.featured) meta.append(make('span', 'jd-featured', '★ 精选'));
      if (isRoot && Object.hasOwn(categories, comment.category))
        meta.append(make('span', 'jd-category', categories[comment.category]));
      const status = isRoot && runtime.helpStatus(comment, !!comment.publishedReplies || comment.replies.some(r => r.status === 'published'));
      if (status) meta.append(make('span',status.cls,status.label));
      meta.append(make('strong', 'jd-discussion-author', author(comment)));
      window.__jdBadges?.append(meta, comment.badge);
      if (threadTools && (isRoot ? !compact : comment.isStarter))
        meta.append(make('span', 'jd-discussion-tag jd-starter', '楼主'));
      if (comment.authorKind === 'maintainer') meta.append(make('span', 'jd-discussion-tag', words.maintainer));
      if (isRoot && comment.authorKind === 'maintainer' && comment.pinnedAt)
        meta.append(make('span', 'jd-discussion-tag', words.pinned));
      meta.append(dateTime(comment.createdAt));
      if (isRoot && comment.discussionScope === 'persistent') meta.append(make('span', 'jd-discussion-tag', words.original + ' · ' + comment.guideVersion));
      const source = isRoot && runtime.getReference(comment.pageHash);
      if (source) {
        const anchor = make('a', 'jd-discussion-fragment', source.label);
        anchor.href = source.href;
        if (compact) meta.insertBefore(anchor,meta.querySelector('time'));
        else meta.prepend(anchor);
      }
      article.append(meta);
      const reference = !isRoot && renderReplyReference(comment, root, byId);
      if (reference) article.append(reference);
      renderBody(article, comment);
      if (comment.image && attachments) attachments.render(article, comment);
      const actions = make('div', 'jd-discussion-actions');
      if (reactionReadEnabled && root.status === 'published') actions.append(reactionPanel(comment.id));
      if (canReply(root, comment)) {
        const replyAction = make('button', 'jd-discussion-action jd-discussion-reply-action', words.reply);
        replyAction.type = 'button'; replyAction.disabled = state.pending || state.posting;
        replyAction.addEventListener('click', () => openComposer(`reply:${comment.id}`, replyAction));
        community?.describe(replyAction, 'reply:' + comment.id);
        actions.append(replyAction);
      }
      if (window.__jdShare) actions.append(window.__jdShare.comment(comment, root));window.route19?.('row',actions,comment,root);
      community?.actions(actions,comment,isRoot);
      if (reportEnabled) {
        const reportAction = make('button', 'jd-discussion-action jd-discussion-report-action', words.report);
        reportAction.type = 'button';
        reportAction.addEventListener('click', () => window.__jdFeedbackDialog?.openReport(comment.id, reportAction));
        actions.append(reportAction);
      }
      if (compact) groupActions(actions);
      if (actions.childElementCount) article.append(actions);
    } else {
      article.append(make('p', 'jd-discussion-tombstone',
        comment.status === 'withdrawn' ? '这条留言已由作者撤回。' : comment.status === 'hidden' ? words.hidden : words.deleted));
      article.append(dateTime(comment.createdAt));
    }
    if (isRoot && comment.replyCount>0) renderReplies(article,comment);
    else if (isRoot && Array.isArray(comment.replies) && comment.replies.length) {
      const replies = make('div', 'jd-discussion-replies');
      replies.setAttribute('aria-label', words.replies);
      const rest = comment.replies.length > 2 ? fold('replies:' + comment.id,
        (compact ? '展开其余 ' : '其余 ') + (comment.replies.length - 1) + ' 条回复') : null;
      if (compact && rest) rest.addEventListener('toggle', () => {
        rest.firstElementChild.textContent = rest.open ? '收起回复' : '展开其余 ' + (comment.replies.length - 1) + ' 条回复';
      });
      const targets = threadTools ? new Map([root, ...root.replies].map(item => [item.id, item])) : null;
      comment.replies.forEach((reply, i) => (rest && i > 0 ? rest : replies).append(renderComment(reply, false, root, targets)));
      if (rest) replies.append(rest);
      article.append(replies);
    }
    return article;
  }
  const collapsedThreads = new Set();
  function renderReplies(article, root, previous=new Map()) {
    const list = make('div','jd-discussion-replies');
    list.setAttribute('aria-label',words.replies);
    const targets = new Map([root,...root.replies].map(c=>[c.id,c]));
    const closed = collapsedThreads.has(root.id);
    const rows = closed ? root.replies.slice(0,2) : root.replies;
    const tail = make('div','jd-reply-tail');
    const progress = make('span','jd-page-count');
    progress.setAttribute('role','status');
    const next = make('button','jd-page-link jd-reply-more');
    const collapse = make('button','jd-page-link jd-reply-collapse','收起回复');
    next.type = collapse.type = 'button';
    const cachedExtra = root.replies.length - rows.length;
    const remaining = root.replyCount - root.replies.length;
    if (root.replyCount>2) {
      progress.textContent = '回复 ' + rows.length + ' / ' + root.replyCount;
      tail.append(progress);
      if (cachedExtra || root.nextReply) {
        next.textContent = cachedExtra ? '展开已读回复' : '再看 ' + Math.min(10,Math.max(1,remaining)) + ' 条回复';
        tail.append(next);
      }
      if (rows.length>2) tail.append(collapse);
    }
    function repaint(){
      const previous = new Map([...list.querySelectorAll(':scope > .jd-discussion-reply')].map(node=>[node.dataset.commentId,node]));
      list.remove();
      renderReplies(article,root,previous);
      bodyDisclosure.refresh();
      scheduleReactions();
    }
    const detached = root.jumpReply && !closed ? root.jumpReply : null;
    for (const row of rows) {
      if (row.id===detached) list.append(make('div','jd-reply-gap','以下为定位到的回复'));
      list.append(previous.get(row.id) ?? renderComment(row,false,root,targets));
    }
    if (tail.childElementCount) list.append(tail);
    article.append(list);
    collapse.addEventListener('click',()=>{
      if (state.pending || state.posting) return;
      if (list.contains(composerHost)) closeComposer(false);
      collapsedThreads.add(root.id);
      repaint();
      const button = document.getElementById(article.id)?.querySelector('.jd-reply-more');
      button?.focus({preventScroll:true});
      button?.scrollIntoView({block:'center',behavior:'instant'});
    });
    next.addEventListener('click', async ()=>{
      if (state.pending || state.posting || next.disabled) return;
      const current = findComment(root.id)?.root;
      if (!current) return;
      const start = cachedExtra ? 2 : current.replies.length - Number(!!current.jumpReply);
      const cursor = current.nextReply;
      if (cachedExtra) collapsedThreads.delete(root.id);
      else {
        next.disabled = true;
        next.textContent = '正在加载…';
        try {
          const slice = await readThread(root.id,root.discussionScope==='persistent',cursor);
          if (!next.isConnected || current!==findComment(root.id)?.root || current.nextReply!==cursor) return;
          if (!slice || slice.id!==root.id || !slice.replies.length || slice.nextReply===cursor) throw Error('INVALID_PAGE');
          const ids = new Set(slice.replies.map(row=>row.id));
          if (ids.has(current.jumpReply)) delete current.jumpReply;
          const jump = current.replies.find(row=>row.id===current.jumpReply);
          current.replies = current.replies.filter(row=>row!==jump && !ids.has(row.id)).concat(slice.replies);
          if (jump) current.replies.push(jump);
          current.nextReply = slice.nextReply;
          current.replyCount = slice.replyCount;
        } catch (error) {
          next.disabled = false;
          next.textContent = error?.name === 'AbortError' ? '回复加载超时，点此重试' : '加载失败，点此重试';
          return;
        }
      }
      const top = tail.getBoundingClientRect().top;
      const hadFocus = document.activeElement===next;
      const first = current.replies[start];
      repaint();
      const added = first && document.getElementById('jd-comment-'+first.id);
      if (added) {
        if (hadFocus) added.focus({preventScroll:true});
        window.scrollBy({top:added.getBoundingClientRect().top-top,behavior:'instant'});
      }
    });
  }
  async function readThread(target, persistent, afterReply=null) {
    const sectionName = persistent ? 'persistent':'current';
    const request = requestFor(persistent ? context.guideVersion : state.activeVersion,null,sectionName);
    const result = await runtime.transport.readDiscussion({...request,target,afterReply});
    if (!result.ok) throw Error('INVALID_THREAD');
    return (persistent ? result.persistent : result.currentVersion).comments[0];
  }
  async function loadTarget(id, persistent, valid=()=>true) {
    const known = findComment(id);
    const root = known?.root || await readThread(id,persistent);
    if (!root || !valid()) return false;
    const page = persistent ? state.persistent : state.pages.get(state.activeVersion);
    if (!page) return false;
    const reply = root.replies.find(r=>r.id===id);
    if (root.id!==id && !reply) return false;
    let current = page.comments.find(r=>r.id===root.id);
    if (!current) {
      current = root;
      page.comments.unshift(current);
      page.seen.add(current.id);
      current.linked = true;
      if (reply && root.replies.indexOf(reply)>1) current.jumpReply = id;
    } else if (reply && !current.replies.some(c=>c.id===id)) {
      current.replies = current.replies.filter(c=>c.id!==current.jumpReply);
      current.replies.push(reply);
      current.jumpReply=id;
      current.replyCount=root.replyCount;
    }
    collapsedThreads.delete(root.id);
    if (!matchesCategory(current)) { filter.value=''; featured.checked=false; }
    renderPage();
    return true;
  }
  function renderVersions() {
    versions.hidden = state.index.length === 0;
    versionButtons.replaceChildren();
    if (versions.hidden) return;
    for (const item of [{ guideVersion: context.guideVersion, current: true },
      ...state.index.map(summary => ({ ...summary, current: false }))]) {
      const page = state.pages.get(item.guideVersion);
      // Backend historical counts include deleted rows. Show a visible count only
      // after this version's raw pagination is complete; never estimate from a subset.
      const label = item.current ? `${words.current} · ${item.guideVersion}` :
        page && !page.nextCursor && !page.weekDeferred ? `${item.guideVersion} · ${words.count(visibleCount(page))}` : item.guideVersion;
      const button = make('button', 'jd-discussion-action', label);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(item.guideVersion === state.activeVersion));
      button.disabled = state.pending || state.posting;
      button.addEventListener('click', () => loadVersion(item.guideVersion));
      versionButtons.append(button);
    }
  }
  function matchesCategory(root) {
    return (!featured.checked || root.featured) && (!filter.value || (root.category || 'none') === filter.value);
  }
  async function revealFirstMatch() {
    // A count can include matches beyond this page. Stop at the first visible group or a failed read.
    if (!compact || !day || (!filter.value && !featured.checked)) return;
    const page = state.pages.get(state.activeVersion);
    // A sparse filter must not defeat the automatic page budget.
    const visited = new Set();
    while (page?.dayTotals && page.comments.length<60 && (page.autoBatches||0)<2 && !page.autoStopped && (page.nextCursor || (weekly && page.weekDeferred)) && !more.hidden && !state.pending && !state.posting &&
        !visited.has(page.nextCursor) && !comments.querySelector('[data-source-day]:not([hidden])')) {
      visited.add(page.nextCursor);
      await loadMore(true);
    }
  }
  for (const input of [filter, featured]) input.addEventListener('change', () => {
    if (activeReply() && !matchesCategory(activeReply().root)) closeComposer(false);
    renderPage();
    revealFirstMatch();
  });
  function renderPage(append=false) {
    const page = state.pages.get(state.activeVersion);
    if (!page) return;
    // A comment-tree refresh/version change invalidates view eligibility, not other comments' writes.
    state.threadLocked = page.status === 'locked';
    lockedNotice.hidden = page.status !== 'locked';
    rootAction.hidden = !writeEnabled || state.threadLocked || state.activeVersion !== context.guideVersion;
    rootAction.disabled = state.pending || state.posting;
    const nodes = new Map();
    if (append) {
      for (const article of section.querySelectorAll('.jd-discussion-comment')) {
        if (!article.querySelector(':scope > .jd-reply-gap')) nodes.set(article.dataset.commentId,article);
      }
    } else bodyDisclosure.reset();
    const display = row=>nodes.get(row.id) ?? renderComment(row,true);
    persistentComments.replaceChildren();
    const persistentPage = state.persistent;
    featured.parentElement.hidden = !featured.checked && !page.comments.some(c => c.featured)
      && !page.dayTotals?.some(c => c.featured && c.count) && !persistentPage?.comments.some(c => c.featured);
    persistent.hidden = !persistentPage;
    if (persistentPage) {
      const kept = projectRoots(persistentPage.comments).filter(matchesCategory);
      persistent.hidden = !kept.length && !persistentPage.nextCursor;
      kept.forEach(comment => persistentComments.append(display(comment)));
    }
    persistentMore.hidden = !persistentPage?.nextCursor;
    persistentMore.disabled = state.pending || state.posting;
    comments.replaceChildren();
    const visibleRoots = projectRoots(page.comments).filter(matchesCategory);
    more.hidden = !page.nextCursor;
    if (day) renderDays(visibleRoots, page, display);
    else if (visibleRoots.length) visibleRoots.forEach(comment => comments.append(display(comment)));
    else if (filter.value || featured.checked || !page.nextCursor) comments.append(make('p', 'jd-discussion-empty',
      filter.value || featured.checked ? (page.nextCursor ? '已加载的讨论中暂无匹配留言，可继续加载。' : '暂无符合筛选条件的讨论。') : words.empty));
    if (!day) rootCount.textContent='已加载 '+page.comments.length+' 条讨论';
    more.disabled = state.pending || state.posting;
    bodyDisclosure.refresh();
    renderVersions();
    if (state.activeTarget === 'root' && (state.threadLocked || state.activeVersion !== context.guideVersion))
      closeComposer(false);
    else placeComposer();
    scheduleReactions();
  }

  const form = make('form', 'jd-discussion-composer');
  form.noValidate = true;
  const identity = make('p', 'jd-discussion-identity', words.explainer + (context.locale === 'en' ? ' ' : '') + words.identity);
  if (threadTools) identity.textContent = '昵称未经验证。留空会分配访客编号，仅在本条讨论内有效。';
  const composerTarget = make('p', 'jd-discussion-composer-target');
  composerTarget.hidden = true;
  const nameLabel = make('label', '', words.name);
  nameLabel.htmlFor = 'jd-discussion-name';
  const nameInput = make('input', 'jd-discussion-input');
  nameInput.id = 'jd-discussion-name'; nameInput.type = 'text'; nameInput.autocomplete = 'off';
  const nameError = make('p', 'jd-discussion-field-error');
  nameError.id = 'jd-discussion-name-error'; nameInput.setAttribute('aria-describedby', nameError.id);
  const nickname=((input)=>{
    const key='guide:remembered-name:v1:jd';
    const row=make('div','comment-name-choice'),label=make('label'),box=make('input');
    const clear=make('button','','清除已存昵称'),note=make('small');
    box.type='checkbox'; box.autocomplete='off'; clear.type='button';
    note.setAttribute('role','status');
    label.append(box,'在此设备记住昵称');
    row.append(label,clear,note);
    let prev='',dirty;
    function read() {
      try {
        const v=localStorage.getItem(key)||'';
        return v.length<=80 && points(v)<=40?v:'';
      } catch { box.disabled=true; note.textContent='无法保存昵称。'; return ''; }
    }
    function sync(name) {
      note.textContent=''; box.disabled=false;
      prev=read(); box.checked=!!prev; clear.hidden=!prev;
      dirty=name != null; input.value=name ?? prev;
    }
    function forget() {
      try { localStorage.removeItem(key); }
      catch { box.checked=true; note.textContent='未能清除已存昵称。'; return; }
      prev=note.textContent=''; clear.hidden=true; box.checked=false;
      return true;
    }
    box.onchange=()=>{
      if(!box.checked&&prev) forget();
      else note.textContent=box.checked ? '发表成功后保存。' : '';
    };
    clear.onclick=()=>{
      const same=input.value===prev;
      if(forget()&&same){
        input.value='';
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }
      input.focus();
    };
    input.oninput=()=>{ dirty=true; };
    const refresh=()=>{if(read()!==prev) sync(dirty?input.value:null);};
    addEventListener('storage',refresh);
    addEventListener('pageshow',refresh);
    return {row,sync,draft:()=>dirty?input.value:null,
      commit(v) {
        if(box.checked&&v.trim()&&read()===prev)
          try { localStorage.setItem(key,v.trim()); } catch { box.checked=false; }
      }
    };
  })(nameInput);

  const bodyLabel = make('label', '', words.body);
  bodyLabel.htmlFor = 'jd-discussion-new-body';
  const bodyInput = make('textarea', 'jd-discussion-input');
  const fields = make('div', 'jd-discussion-fields');
  const categoryLabel = make('label', '', '讨论分类（可选）');
  const category = make('select', 'jd-discussion-input');
  category.id = 'jd-category';
  runtime.categoryOptions(category);
  categoryLabel.append(category);
  const spoilerLabel = make('label', '', '剧透提醒');
  const spoiler = make('select', 'jd-discussion-input');
  spoiler.id = 'jd-spoiler';
  spoiler.add(new Option('不标记', ''));
  for (const [key, label] of Object.entries(spoilers)) spoiler.add(new Option(label, key));
  spoilerLabel.append(spoiler);
  const note = make('p', 'jd-spoiler-note');
  note.id = 'jd-spoiler-note';
  spoiler.setAttribute('aria-describedby', note.id);
  note.setAttribute('aria-live', 'polite');
  fields.append(categoryLabel, spoilerLabel, note);
  fields.hidden = !supportsLabels;
  function updateNote() {
    const inherited = spoiler.options[0].disabled;
    note.hidden = !spoiler.value;
    note.textContent = !spoiler.value ? '' :
      (inherited ? '回复会沿用上文的剧透保护。' : '') + '正文默认收起，全站讨论不显示剧透内容。';
  }
  bodyInput.id = 'jd-discussion-new-body'; bodyInput.rows = 5;
  const bodyError = make('p', 'jd-discussion-field-error');
  bodyError.id = 'jd-discussion-body-error';
  const subscriptionChoice = make('div', 'jd-discussion-subscription-choice');
  subscriptionChoice.hidden = !subscriptionEnabled;
  const optInLabel = make('label', 'jd-discussion-subscription-opt-label');
  const subscriptionOptIn = make('input', 'jd-discussion-subscription-opt-in');
  subscriptionOptIn.type = 'checkbox';
  optInLabel.append(subscriptionOptIn, make('span', '', subscriptionWords.optIn));
  const emailLabel = make('label', 'jd-discussion-subscription-email-label', subscriptionWords.email);
  emailLabel.htmlFor = 'jd-discussion-subscription-email'; emailLabel.hidden = true;
  const subscriptionEmail = make('input', 'jd-discussion-input jd-discussion-subscription-email');
  subscriptionEmail.id = emailLabel.htmlFor; subscriptionEmail.type = 'email';
  subscriptionEmail.autocomplete = 'off'; subscriptionEmail.maxLength = 254; subscriptionEmail.hidden = true;
  const emailHelp = make('p', 'jd-discussion-subscription-help', subscriptionWords.help);
  emailHelp.id = 'jd-discussion-subscription-help'; subscriptionEmail.setAttribute('aria-describedby', emailHelp.id);
  subscriptionChoice.append(optInLabel, emailLabel, subscriptionEmail, emailHelp);
  const honeypot = make('input', 'jd-discussion-honeypot');
  honeypot.type = 'text'; honeypot.name = 'website'; honeypot.autocomplete = 'off';
  honeypot.tabIndex = -1; honeypot.setAttribute('aria-hidden', 'true');
  const verifySlot = make('div', 'jd-discussion-turnstile');
  const formStatus = make('p', 'jd-discussion-form-status');
  formStatus.setAttribute('role', 'status'); formStatus.setAttribute('aria-live', 'polite');
  formStatus.tabIndex = -1;
  const verifyRetry = make('button', 'jd-discussion-action', words.verifyRetry);
  verifyRetry.type = 'button'; verifyRetry.hidden = true;
  const confirmUnposted = make('button', 'jd-discussion-action jd-discussion-confirm-unposted', words.confirmUnposted);
  confirmUnposted.type = 'button'; confirmUnposted.hidden = true;
  const actions = make('div', 'jd-discussion-composer-actions');
  const submit = make('button', 'jd-discussion-action jd-discussion-submit', words.rootSubmit);
  submit.type = 'submit'; submit.disabled = true;
  const cancel = make('button', 'jd-discussion-action', words.cancel);
  cancel.type = 'button';
  actions.append(submit, cancel);
  bodyInput.setAttribute('aria-describedby', bodyError.id);
  // A URL can still point at an earlier section. Offer it first, never attach it implicitly.
  const sourceRow = make('div', 'jd-source-row');
  const sourceLabel = make('label', '', '关联');
  const source = make('select', 'jd-discussion-input');
  const clearSource = make('button', 'jd-discussion-action', '取消关联');
  source.id = 'jd-comment-source';
  sourceLabel.htmlFor = source.id;
  clearSource.type = 'button';
  const picker = make('div', 'jd-source-picker');
  const caption = make('span');
  caption.setAttribute('aria-hidden','true');
  picker.append(caption,source);
  sourceRow.append(sourceLabel, picker, clearSource);
  function syncSource() {
    clearSource.hidden = source.selectedIndex <= 0;
    caption.textContent = source.selectedOptions[0]?.text || '';
  }
  source.onchange = () => { syncSource(); saveDraft(); };
  clearSource.onclick = () => { source.selectedIndex = 0; source.onchange(); source.focus(); };
  function restoreSource(target, draft) {
    sourceRow.hidden = true;
    source.replaceChildren();
    if (target !== 'root') return;
    const dayLabel = day ? 'D' + day + (context.pagePath.endsWith('-lunch.html') ? ' 午休' : '') : '';
    const base = runtime.getCommentPageHash('');
    const suggested = runtime.getCommentPageHash();
    const prefix = dayLabel ? dayLabel + ' · ' : '';
    source.add(new Option(dayLabel || '本页', base));
    const main = document.getElementById('quarto-document-content');
    const items = 'section[id],.event-record[id],.choice-row[id],details.kt-read-more[id],details.ending-question[id]';
    const labels = new Map(), groups = new Map();
    for (const el of main.querySelectorAll(items)) {
      const hash = runtime.getCommentPageHash('#' + encodeURIComponent(el.id));
      if (hash === base) continue;
      // Restore a previously chosen section even if its parent has since closed.
      if (el.parentElement.closest('details:not([open])') || el.closest('[hidden],[inert],[aria-hidden=true],.collapse:not(.show)') || !el.getClientRects().length) {
        if (hash === draft?.sourceHash) source.add(new Option(prefix + '草稿关联的小节（已折叠）',hash));
        continue;
      }
      const title = el.querySelector(':scope > :is(h2,h3,h4,h5,h6,summary),:scope > p:first-child .lookup-name');
      if (!title) continue;
      const copy = (title.querySelector('.lookup-name') || title).cloneNode(true);
      copy.querySelectorAll('button,svg,.anchorjs-link,[aria-hidden=true],.visually-hidden,[hidden],.gr-control').forEach(c => c.remove());
      const text = copy.textContent.trim().replace(/\s+/g,' ');
      if (!text) continue;
      const number = el.matches('.achievement-entry') ? ' #' + el.id.slice(1) : '';
      const owner = title.querySelector('.ending-person')?.textContent.trim();
      const name = (owner ? owner + ' · ' : '') + text + number;
      labels.set(el,name);
      const option = new Option(prefix + name, hash);
      source.add(option, hash === suggested ? 1 : null);
      if (!groups.has(name)) groups.set(name,[]);
      groups.get(name).push({option,el,place:el.closest('[data-place]')?.dataset.place});
    }
    for (const [name,rows] of groups) {
      if (rows.length < 2) continue;
      for (const {option,el,place} of rows) {
        const unique = place && rows.filter(r => r.place === place).length === 1;
        const scope = unique ? place : labels.get(el.parentElement.closest('section[id],details[id]'));
        if (scope) option.text = prefix + scope + ' · ' + name;
      }
    }
    if (draft?.sourceHash) source.value = draft.sourceHash;
    if (source.selectedIndex < 0) source.selectedIndex = 0;
    sourceRow.hidden = !day && source.length === 1;
    syncSource();
  }
  document.getElementById('quarto-document-content')?.addEventListener('toggle', event => {
    if (event.target.matches('details') && state.activeTarget === 'root' && !state.posting)
      restoreSource('root', {sourceHash:source.value});
  }, true);
  form.append(composerTarget, sourceRow, identity, nameLabel, nameInput, nameError, nickname.row, fields, bodyLabel, bodyInput, bodyError,
    subscriptionChoice, honeypot, verifySlot, formStatus, verifyRetry, confirmUnposted, actions);
  richText.mount(bodyInput);
  const attachments = runtime.transport.supportsImages && writeEnabled
    ? window.__jdImages.create({make,bodyInput,bodyError,saveDraft,updateSubmit}) : null;
  const expressions = threadTools && writeEnabled
    ? window.__jdExpressions.create({make,bodyInput,bodyError,toolbar:attachments?.toolbar}) : null;
  const badges = writeEnabled ? window.__jdBadges?.create({nameInput,saveDraft}) : null;
  const community = writeEnabled ? window.__jdCommunity?.create({
    make, bodyInput, rootAction, state, refresh:manualRefresh, postNotice, closeComposer
  }) : null;
  if (compact) {
    identity.textContent = '昵称未验证，留空分配本楼访客编号。';
    nameInput.placeholder = words.name;
    nameLabel.classList.add('visually-hidden');
    bodyLabel.classList.add('visually-hidden');
    bodyInput.rows = 3;
    for (const [label,select,text] of [[categoryLabel,category,'分类'],[spoilerLabel,spoiler,'不标剧透']]) {
      select.setAttribute('aria-label',label.firstChild.textContent);
      label.firstChild.remove();
      select.options[0].textContent = text;
    }
    if (attachments) {
      const bar = make('div','jd-write-tools');
      attachments.toolbar.before(bar);
      bar.append(attachments.toolbar,fields);
      bar.after(note);
    } else bodyError.after(fields);
    actions.append(submit);
  }
  function categoryPrompt() {
    if (!compact || state.activeTarget !== 'root') return;
    bodyInput.placeholder = characters && (!category.value || category.value === 'story')
      ? '哪段对话让你对某个角色有了新的看法？' : category.value === 'story' ? '分享你的发现吧。同一话题可以回复原留言继续补充。' :
      category.value === 'help' ? '卡在哪一天、哪个选项？写下游戏版本和试过的方法，方便大家帮你。' :
      '欢迎提问、补充攻略或分享感想。同一话题可回复原留言。';
  }
  if (writeEnabled) composerHost.append(form);

  let turnstileScript = null;
  let widgetId = null;
  let token = null;
  let widgetGeneration = 0;
  const points = value => Array.from(value).length;
  function saveDraft() {
    if (state.activeTarget) state.drafts.set(state.activeTarget,
      { name: nickname.draft(), body: bodyInput.value, ranges:bodyInput.fx.spans(), category: category.value, spoiler: spoiler.value, image:attachments?.value(),
        sourceHash:state.activeTarget === 'root' ? source.value : undefined,
        badgeChoice:badges?.draft(),
        subscriptionOptIn: subscriptionOptIn.checked, subscriptionEmail: subscriptionEmail.value });
    if (state.activeTarget) community?.save(state.activeTarget,state.drafts.get(state.activeTarget));
  }
  function fieldError(input, messageNode, messageText) {
    messageNode.textContent = messageText || '';
    if (messageText) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  for (const [field, note] of [[nameInput, nameError], [bodyInput, bodyError]]) {
    field.addEventListener('input', () => {
      if (!note.textContent) return;
      if (formStatus.textContent === note.textContent) formStatus.textContent = '';
      fieldError(field, note, '');
    });
  }
  function clearFieldErrors() {
    fieldError(nameInput, nameError, '');
    fieldError(bodyInput, bodyError, '');
  }
  function updateSubmit() {
    filter.disabled = featured.disabled = state.pending || state.posting;
    category.disabled = spoiler.disabled = state.posting;
    subscriptionOptIn.disabled = subscriptionEmail.disabled = state.posting;
    const uncertain = state.uncertainTargets.has(state.activeTarget);
    confirmUnposted.hidden = !uncertain;
    const reply = activeReply();
    const unavailable = state.activeTarget !== 'root' && (!reply || !canReply(reply.root, reply.comment));
    confirmUnposted.disabled = state.pending || state.posting || unavailable;
    source.disabled = clearSource.disabled = state.posting || uncertain;
    attachments?.lock(state.posting || uncertain);
    expressions?.lock(state.posting || uncertain);
    badges?.lock(state.posting || uncertain);
    submit.disabled = state.pending || state.posting || uncertain || unavailable || !!attachments?.busy() || !token || !state.activeTarget;
  }
  function clearWidget() {
    widgetGeneration++;
    token = null;
    if (widgetId !== null && window.turnstile) {
      try { window.turnstile.remove(widgetId); } catch { /* A failed widget is already unusable. */ }
    }
    widgetId = null;
    verifySlot.replaceChildren();
    updateSubmit();
  }
  function ensureTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (turnstileScript) return turnstileScript;
    turnstileScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(() => { script.remove(); reject(Error('TURNSTILE_UNAVAILABLE')); }, 10_000);
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.turnstile) resolve(window.turnstile);
        else { script.remove(); reject(Error('TURNSTILE_UNAVAILABLE')); }
      };
      script.onerror = () => { clearTimeout(timeout); script.remove(); reject(Error('TURNSTILE_UNAVAILABLE')); };
      document.head.append(script);
    }).catch(error => { turnstileScript = null; throw error; });
    return turnstileScript;
  }
  async function renderChallenge(messageText = words.verifyWait) {
    clearWidget();
    if (!state.activeTarget || !writeEnabled) return;
    const selected = activeReply();
    if (state.activeTarget !== 'root' && (!selected || !canReply(selected.root, selected.comment))) {
      formStatus.textContent = state.threadLocked ? words.postLocked : words.replyUnavailable;
      verifyRetry.hidden = true; return;
    }
    if (state.uncertainTargets.has(state.activeTarget)) {
      formStatus.textContent = words.postUnknown; verifyRetry.hidden = true;
      return;
    }
    const generation = widgetGeneration;
    formStatus.textContent = messageText;
    verifyRetry.hidden = true;
    try {
      const turnstile = await ensureTurnstile();
      if (generation !== widgetGeneration || !state.activeTarget) return;
      const compactTurnstile = verifySlot.getBoundingClientRect().width < 300;
      widgetId = turnstile.render(verifySlot, {
        sitekey: runtime.transport.turnstileSitekey, action: 'discussion_post',
        theme: 'auto', size: compactTurnstile ? 'compact' : 'flexible',
        'response-field': false,
        callback(value) {
          if (generation !== widgetGeneration || state.posting) return;
          token = value; updateSubmit(); verifyRetry.hidden = true;
          if (formStatus.textContent === words.verifyWait || formStatus.textContent === words.verifyLoad)
            formStatus.textContent = '';
        },
        'error-callback'() {
          if (generation !== widgetGeneration) return true;
          token = null; updateSubmit(); formStatus.textContent = words.verifyLoad;
          verifyRetry.hidden = false; return true;
        },
        'expired-callback'() {
          if (generation === widgetGeneration) renderChallenge(words.verifyWait);
        },
        'timeout-callback'() {
          if (generation === widgetGeneration) renderChallenge(words.verifyWait);
        },
      });
    } catch {
      if (generation !== widgetGeneration) return;
      token = null; updateSubmit(); formStatus.textContent = words.verifyLoad;
      verifyRetry.hidden = false;
    }
  }
  function closeComposer(restoreFocus = true) {
    if (!state.activeTarget) return;
    expressions?.close();
    saveDraft();
    const opener = state.opener;
    state.activeTarget = null; state.activeReplyRootId = null; state.replyUnavailable = false; state.opener = null;
    attachments?.restore(null);
    clearWidget();
    composerHost.hidden = true;
    comments.before(composerHost);
    if (restoreFocus && opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
    else if (restoreFocus) refresh.focus({ preventScroll: true });
  }
  function placeComposer() {
    if (!state.activeTarget) return;
    if (state.activeTarget === 'root') {
      if (rootAction.hidden) { closeComposer(false); return; }
      composerTarget.hidden = true;
      composerTarget.removeAttribute('data-reply-to-comment-id');
      composerTarget.removeAttribute('data-parent-comment-id');
      headingRow.after(composerHost);
    } else {
      const targetId = state.activeTarget.slice(6);
      const selected = activeReply();
      const article = document.getElementById(`jd-comment-${targetId}`);
      const action = article && [...article.children].find(node => node.classList.contains('jd-discussion-actions'))
        ?.querySelector('.jd-discussion-reply-action');
      composerTarget.dataset.replyToCommentId = targetId;
      composerTarget.dataset.parentCommentId = state.activeReplyRootId;
      composerTarget.hidden = false;
      if (!selected || !canReply(selected.root, selected.comment) || !action) {
        // Keep the exact target and an accessible, copyable draft even after its
        // Reply action disappears. Never reinterpret it as a reply to the root.
        state.replyUnavailable = true;
        const label = selected?.comment.status === 'hidden' ? words.replyHidden :
          selected?.comment.status === 'deleted' ? words.replyDeleted : words.replyMissing;
        composerTarget.replaceChildren(make('span', '', label));
        comments.before(composerHost);
        composerHost.hidden = false;
        clearWidget(); verifyRetry.hidden = true;
        formStatus.textContent = state.threadLocked ? words.postLocked : words.replyUnavailable;
        return;
      }
      const restored = state.replyUnavailable;
      state.replyUnavailable = false;
      state.activeReplyRootId = selected.root.id;
      revealComment(article);
      composerTarget.dataset.parentCommentId = selected.root.id;
      composerTarget.replaceChildren(make('span', '', words.replyingTo(author(selected.comment))), dateTime(selected.comment.createdAt));
      if (threadTools) composerTarget.append(quote(selected.comment));
      state.opener = action;
      action.parentElement.after(composerHost);
      if (restored) renderChallenge();
    }
    composerHost.hidden = false;
  }
  function openComposer(target, opener) {
    if (!writeEnabled || state.threadLocked || state.pending || state.posting) return;
    const selected = target === 'root' ? null : findComment(target.slice(6));
    if (target !== 'root' && (!selected || !canReply(selected.root, selected.comment))) return;
    const firstInput = compact ? bodyInput : nameInput;
    if (state.activeTarget === target) { firstInput.focus(); return; }
    if (state.activeTarget) closeComposer(false);
    state.activeTarget = target; state.activeReplyRootId = selected?.root.id ?? null; state.opener = opener;
    const draft = community ? community.restore(target) : state.drafts.get(target);
    restoreSource(target, draft);
    categoryLabel.hidden = target !== 'root';
    category.value = draft?.category ?? (characters && target === 'root' ? 'story' : '');
    const minimum = selected?.comment.spoiler || selected?.root.spoiler || '';
    for (const option of spoiler.options)
      option.disabled = !!minimum && (!option.value || (minimum === 'ending' && option.value !== 'ending'));
    spoiler.value = draft?.spoiler || minimum;
    if (spoiler.selectedOptions[0]?.disabled) spoiler.value = minimum;
    updateNote();
    bodyInput.placeholder = supportsLabels
      ? (target === 'root' ? '欢迎提问、补充攻略或分享感想。同一话题可回复原留言。' : '写下你的回复…')
      : target === 'root'
      ? '欢迎提问、补充攻略或分享感想。同一话题可回复原留言，剧透请先注明范围。'
      : '写下你的回复。涉及后续剧情时，请先注明剧透范围。';
    categoryPrompt();
    nickname.sync(draft?.name); bodyInput.value = draft?.body ?? ''; bodyInput.fx.restore(draft);
    badges?.restore(draft?.badgeChoice);
    attachments?.restore(draft?.image);
    subscriptionOptIn.checked = draft?.subscriptionOptIn === true; subscriptionEmail.value = draft?.subscriptionEmail ?? '';
    emailLabel.hidden = subscriptionEmail.hidden = !subscriptionOptIn.checked;
    honeypot.value = '';
    clearFieldErrors(); postNotice.textContent = '';
    submit.textContent = target === 'root' ? words.rootSubmit : words.replySubmit;
    placeComposer();
    firstInput.focus({ preventScroll: true });
    if (compact) firstInput.scrollIntoView({block:'nearest',behavior:'instant'});
    renderChallenge();
  }
  function validateDraft(target) {
    clearFieldErrors();
    const name = nameInput.value.trim();
    const body = bodyInput.value.trim();
    if((bodyInput.fx.spans(true)?.length||0)>128) {
      fieldError(bodyInput, bodyError, document.documentElement.lang.startsWith('en')?'Too many formatting changes. Remove a few and try again.':'格式过多，请减少几处后再发表。'); return false;
    }
    let valid = true;
    if (points(name) > 40) { fieldError(nameInput, nameError, words.nameLong); valid = false; }
    if (!body) { fieldError(bodyInput, bodyError, words.emptyBody); valid = false; }
    else if (points(body) > 2000) { fieldError(bodyInput, bodyError, words.bodyLong); valid = false; }
    if (!valid) (nameInput.hasAttribute('aria-invalid') ? nameInput : bodyInput).focus();
    return valid;
  }
  async function refreshDiscussion() {
    // Stage every requested page before replacing caches: a later-page error
    // leaves the complete previous view and composer available for retry.

    saveDraft();
    const loadedVersionRoots = state.pages.get(state.activeVersion)?.comments.length ?? 0;
    const loadedPersistentRoots = state.persistent?.comments.length ?? 0;
    const replyRootId = state.activeTarget?.startsWith('reply:') ? state.activeReplyRootId : null;
    const replySection = replyRootId && state.persistent?.comments.some(root => root.id === replyRootId) ? 'persistent' :
      replyRootId && state.pages.get(state.activeVersion)?.comments.some(root => root.id === replyRootId) ? 'current' : null;
    const response = await read(state.activeVersion, null);
    const persistentData = response.persistent ?? { comments: [], nextCursor: null };
    if (!Array.isArray(persistentData.comments)) throw Error('INVALID_DISCUSSION_RESPONSE');
    const persistentPage = { comments: [...persistentData.comments], seen: new Set(persistentData.comments.map(root => root.id)), nextCursor: persistentData.nextCursor };
    const roots = response.currentVersion.comments;
    const page = { status: response.thread.status, comments: [...roots], seen: new Set(roots.map(root => root.id)), nextCursor: response.currentVersion.nextCursor, dayTotals: response.currentVersion.dayTotals, weekDeferred: response.currentVersion.weekDeferred };
    for (const [selected, expected] of [['current', loadedVersionRoots], ['persistent', loadedPersistentRoots]]) {
      const selectedPage = selected === 'persistent' ? persistentPage : page;
      const cursors = new Set();
      // New roots can push the open reply target beyond the previous page count.
      while (selectedPage.nextCursor && (selectedPage.comments.length < expected ||
          (replySection === selected && !selectedPage.seen.has(replyRootId)))) {
        if (cursors.has(selectedPage.nextCursor)) throw Error('REPEATED_DISCUSSION_CURSOR');
        cursors.add(selectedPage.nextCursor);
        const next = await read(selected === 'persistent' ? context.guideVersion : state.activeVersion, selectedPage.nextCursor, selected);
        const data = selected === 'persistent' ? next.persistent : next.currentVersion;
        if (!Array.isArray(data?.comments)) throw Error('INVALID_DISCUSSION_RESPONSE');
        for (const root of data.comments) if (!selectedPage.seen.has(root.id)) { selectedPage.comments.push(root); selectedPage.seen.add(root.id); }
        selectedPage.nextCursor = data.nextCursor;
      }
    }
    reactionEpoch++;
    for (const item of reactionCache.values()) item.error='';
    state.pages.set(state.activeVersion, page);
    state.persistent = persistentPage;
    if (state.activeVersion === context.guideVersion) state.index = response.earlierVersions;
    // Moving the existing composer through a replaced comment tree can blur it.
    if (state.activeTarget?.startsWith('reply:') && !findComment(state.activeTarget.slice(6)))
      await loadTarget(state.activeTarget.slice(6),replySection==='persistent');
    const focused = document.activeElement;
    const selection = focused === nameInput || focused === bodyInput ? [focused.selectionStart, focused.selectionEnd] : null;
    renderPage();
    if (focused?.isConnected && section.contains(focused) && focused.getClientRects().length) {
      focused.focus({ preventScroll: true });
      if (selection) focused.setSelectionRange(...selection);
    } else if (focused && section.contains(focused)) refresh.focus({ preventScroll: true });
  }
  async function manualRefresh() {
    if (state.pending || state.posting) return;
    const focused = document.activeElement;
    const scrollX = window.scrollX, scrollY = window.scrollY;
    const visible = [...section.querySelectorAll('article[id]')].find(node => node.getBoundingClientRect().bottom > 0);
    const position = visible ? { id: visible.id, top: visible.getBoundingClientRect().top } : null;
    busy(true); refresh.textContent = words.refreshing; message();
    try { await refreshDiscussion(); message(); }
    catch (error) { readError(error, manualRefresh, words.reloadFailed); scheduleReactions(); }
    finally {
      busy(false); refresh.textContent = words.refresh;
      if (focused === refresh || !focused?.isConnected || !focused.getClientRects().length) refresh.focus({ preventScroll: true });
      const anchor = position && document.getElementById(position.id);
      window.scrollTo(scrollX, anchor ? window.scrollY + anchor.getBoundingClientRect().top - position.top : scrollY);
      positionReactionMenu();
    }
  }
  function outcomeUnknown(error) {
    if (typeof error?.outcomeUnknown === 'boolean') return error.outcomeUnknown;
    return !['RATE_LIMITED', 'VERIFICATION_FAILED', 'THREAD_LOCKED', 'VALIDATION_FAILED', 'INVALID_INPUT', 'INVALID_REQUEST'].includes(error?.code) && !error?.fieldErrors;
  }
  function postError(error) {
    if (error?.code?.startsWith('IMAGE_')) {
      const reasons = { IMAGE_TICKET:'图片上传凭证已失效，请重新提交', IMAGE_PAUSED:'图片上传已暂停', IMAGE_RATE:'图片上传次数或流量已达上限，请稍后再试',
        IMAGE_BUDGET:'图片额度已用完', IMAGE_INVALID:'图片格式不符合要求，请换一张静态截图',
        IMAGE_TOO_LARGE:'压缩后图片过大，请先裁剪' };
      return (reasons[error.code] || '图片服务暂时不可用')+'。可移除图片，保留文字继续发表。';
    }
    if (error?.code === 'RATE_LIMITED') return words.rateLimited;
    if (error?.code === 'VERIFICATION_FAILED') return words.verifyFailed;
    if (error?.code === 'THREAD_LOCKED') return words.postLocked;
    if (error?.fieldErrors?.replyToCommentId || error?.fieldErrors?.parentCommentId) return words.replyUnavailable;
    const fields = error?.fieldErrors;
    if (fields?.displayName) {
      const reason = fields.displayName === 'RESERVED_NAME' ? words.reservedName :
        fields.displayName === 'LENGTH' ? words.nameLong : words.badName;
      fieldError(nameInput, nameError, reason);
      return reason;
    }
    if (fields?.body || fields?.format) {
      const reason = fields.format ? words.invalidFormat : bodyInput.value.trim() ? words.bodyLong : words.emptyBody;
      fieldError(bodyInput, bodyError, reason);
      return reason;
    }
    if (fields?.pageHash === 'LENGTH') return words.badHash;
    return words.postFailed;
  }
  const validSubscriptionExpiry = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
  const subscriptionStates = Object.keys(subscriptionWords.states);
  const validSubscription = result => result?.ok === true && result.subscription &&
    subscriptionStates.includes(result.subscription.state) && typeof result.subscription.mayRetry === 'boolean' &&
    (result.subscription.expiresAt === undefined || validSubscriptionExpiry(result.subscription.expiresAt));
  const validEmail = email => typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  function newSubscriptionProof() {
    try { return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join(''); }
    catch { return null; }
  }
  function showSubscription(snapshot, commentId) {
    // These objects and their credentials live only in this closure; no public comment metadata or storage.
    const card = make('section', 'jd-discussion-subscription-result');
    const title = make('h3', '', subscriptionWords.title);
    const notice = make('p', 'jd-discussion-subscription-status');
    notice.setAttribute('role', 'status'); notice.setAttribute('aria-live', 'polite'); notice.tabIndex = -1;
    const label = make('label', 'jd-discussion-subscription-correction', subscriptionWords.email);
    const email = make('input', 'jd-discussion-input jd-discussion-subscription-correct-email');
    email.type = 'email'; email.autocomplete = 'off'; email.maxLength = 254; email.value = snapshot.email;
    label.append(email);
    const retry = make('button', 'jd-discussion-action jd-discussion-subscription-retry', subscriptionWords.retry);
    const check = make('button', 'jd-discussion-action jd-discussion-subscription-check', subscriptionWords.check);
    retry.type = check.type = 'button';
    const controls = make('div', 'jd-discussion-subscription-controls'); controls.append(retry, check);
    card.append(title, notice, label, controls); subscriptionResults.prepend(card);
    const job = { commentId, proof: snapshot.proof, email: snapshot.email, pending: false,
      fixed: false, unknown: false, localInvalid: !validEmail(snapshot.email), result: null, error: '', retryable: true };
    const usable = /^[0-9a-f]{64}$/.test(job.proof ?? '') &&
      typeof commentId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(commentId);
    function paint() {
      // Capture the editor at paint time, after any scrolling/editing during this request.
      const focused = document.activeElement;
      const editor = state.activeTarget && !composerHost.hidden ?
        (form.contains(focused) && focused.matches('input, textarea') ? focused : bodyInput) : null;
      const before = editor?.getBoundingClientRect();
      const viewportTop = window.visualViewport?.offsetTop ?? 0;
      const preserveEditor = before?.height > 0 && before.top < viewportTop + (window.visualViewport?.height ?? innerHeight) && before.bottom > viewportTop;
      const previousHeight = card.getBoundingClientRect().height;
      const stateName = job.result?.state;
      label.hidden = !job.localInvalid || job.fixed || !usable;
      email.disabled = job.pending;
      retry.hidden = !usable || job.unknown || ['active', 'cancelled', 'expired', 'verification_pending', 'verification_unknown'].includes(stateName) ||
        (!job.localInvalid && !(job.result ? job.result.mayRetry : job.retryable));
      check.hidden = !usable || job.localInvalid;
      retry.disabled = check.disabled = job.pending;
      notice.textContent = !usable ? subscriptionWords.noProof : job.pending ? job.message :
        job.error || (job.localInvalid ? subscriptionWords.invalid : stateName ? subscriptionWords.states[stateName] : subscriptionWords.sending);
      if (preserveEditor && editor.isConnected && Math.abs(card.getBoundingClientRect().height - previousHeight) > .5) {
        const movement = editor.getBoundingClientRect().top - before.top;
        if (Math.abs(movement) > .5) window.scrollBy({ top: movement, behavior: 'instant' });
      }
    }
    async function request(checkOnly) {
      if (job.pending || !usable || (!checkOnly && (job.unknown || retry.hidden))) return;
      if (!checkOnly && !job.fixed) {
        job.email = email.value.trim(); job.localInvalid = !validEmail(job.email);
        if (job.localInvalid) { job.error = ''; paint(); email.focus({ preventScroll: true }); return; }
      }
      const focused = document.activeElement === (checkOnly ? check : retry);
      job.pending = true; job.message = checkOnly ? subscriptionWords.checking : subscriptionWords.sending; paint();
      const input = { commentId: job.commentId, pageKey: context.pageKey, locale: context.locale, subscriptionProof: job.proof };
      try {
        const response = await (checkOnly ? runtime.transport.readSubscriptionStatus(input) : runtime.transport.enrollSubscription({ ...input, email: job.email }));
        if (!validSubscription(response)) { const error = Error('SUBSCRIPTION_RESPONSE_INVALID'); error.outcomeUnknown = true; throw error; }
        job.result = { ...response.subscription }; job.error = '';
        job.unknown = response.subscription.state === 'verification_unknown';
        if (!checkOnly || response.subscription.state !== 'not_requested') job.fixed = true;
      } catch (error) {
        if (checkOnly) { job.error = subscriptionWords.statusFailed; }
        else {
          job.unknown = error?.outcomeUnknown !== false;
          job.fixed = job.fixed || job.unknown || error?.code === 'SUBSCRIPTION_EMAIL_FIXED';
          job.error = job.unknown ? subscriptionWords.unknown : error?.code === 'SUBSCRIPTION_EMAIL_INVALID' ? subscriptionWords.invalid :
            error?.code === 'SUBSCRIPTION_UNAVAILABLE' ? subscriptionWords.unavailable : error?.code === 'SUBSCRIPTION_RATE_LIMITED' ? subscriptionWords.rate :
            error?.code === 'SUBSCRIPTION_EMAIL_FIXED' ? subscriptionWords.fixed : subscriptionWords.failed;
          job.localInvalid = !job.fixed && error?.code === 'SUBSCRIPTION_EMAIL_INVALID';
          job.retryable = error?.code !== 'SUBSCRIPTION_EMAIL_FIXED';
        }
      } finally {
        job.pending = false; paint();
        // Restore only our own clicked control; never take focus from a new draft or another card.
        if (focused && [document.body, retry, check].includes(document.activeElement)) {
          const next = !check.hidden ? check : !retry.hidden ? retry : notice; next.focus({ preventScroll: true });
        }
      }
    }
    retry.addEventListener('click', () => { retry.focus({ preventScroll: true }); void request(false); });
    check.addEventListener('click', () => { check.focus({ preventScroll: true }); void request(true); });
    paint(); if (usable && !job.localInvalid) void request(false);
  }
  async function submitDraft(event) {
    event.preventDefault();
    const target = state.activeTarget;
    if (!target || state.pending || state.posting || attachments?.busy() || state.uncertainTargets.has(target) || !validateDraft(target)) return;
    const selected = activeReply();
    if (target !== 'root' && (!selected || !canReply(selected.root, selected.comment))) {
      saveDraft(); placeComposer(); updateSubmit(); return;
    }
    if (!token) { formStatus.textContent = words.verifyWait; return; }
    const subscriptionSnapshot = subscriptionEnabled && subscriptionOptIn.checked ?
      { email: subscriptionEmail.value.trim(), proof: newSubscriptionProof() } : null;
    let subscriptionPostedId = null;
    const usedToken = token;
    token = null;
    state.posting = true; updateSubmit(); cancel.disabled = true;
    rootAction.disabled = refresh.disabled = true;
    versionButtons.querySelectorAll('button').forEach(button => { button.disabled = true; });
    more.disabled = persistentMore.disabled = true;
    section.querySelectorAll('.jd-discussion-reply-action').forEach(button => { button.disabled = true; });
    formStatus.textContent = words.posting;
    const payload = {
      pageKey: context.pageKey, locale: context.locale, guideVersion: context.guideVersion,
      displayName: nameInput.value, body: bodyInput.value, format:bodyInput.fx.spans(true),
      pageHash: target === 'root' ? source.value : '',
      parentCommentId: selected?.root.id ?? null,
      replyToCommentId: selected?.comment.id ?? null,
      turnstileToken: usedToken, honeypot: honeypot.value,
    };
    if (subscriptionSnapshot?.proof) payload.subscriptionProof = subscriptionSnapshot.proof;
    if (attachments?.value()) {
      payload.image = attachments.value();
      payload.progress = message => { formStatus.textContent = message; };
    }
    if (badges?.value()) payload.badge = badges.value();
    if (supportsLabels) {
      if (target === 'root' && category.value) payload.category = category.value;
      if (spoiler.value) payload.spoiler = spoiler.value;
    }
    try {
      const posted = await runtime.transport.postComment(payload);
      if (posted?.httpStatus !== 201) throw Error('DISCUSSION_POST_FAILED');
      nickname.commit(payload.displayName);
      window.route19?.('posted',posted.commentId,payload.parentCommentId,payload.guideVersion,selected?.root);
      subscriptionPostedId = posted.commentId;
      badges?.commit();
      if (target === 'root') {
        featured.checked = false;
        if (!matchesCategory(payload)) filter.value = '';
      }
      // Subscription work is deliberately outside the comment request catch and refresh lifecycle.
      if (subscriptionSnapshot) queueMicrotask(() => { try { showSubscription(subscriptionSnapshot, subscriptionPostedId); } catch { /* Never change the confirmed public outcome. */ } });
      community?.forget(target);
      state.drafts.delete(target); state.uncertainTargets.delete(target);
      attachments?.restore(null);
      state.activeTarget = null; state.activeReplyRootId = null; state.replyUnavailable = false; state.opener = null;
      clearWidget(); composerHost.hidden = true; comments.before(composerHost);
      postNotice.textContent = target === 'root' ? words.rootSuccess : words.replySuccess;
      if (payload.image) postNotice.textContent += '图片已随评论公开。';
      postNotice.dataset.state = 'success';
      try {
        await refreshDiscussion();
        if (target!=='root' && posted.commentId && !findComment(posted.commentId)) {
          await loadTarget(posted.commentId,selected?.root.discussionScope==='persistent');
        }
        const rendered = posted.commentId && document.getElementById(`jd-comment-${posted.commentId}`);
        if (rendered) revealComment(rendered);
        (rendered || postNotice).focus({ preventScroll: true });
      } catch {
        postNotice.textContent = words.refreshFailed;
        postNotice.focus({ preventScroll: true });
      }
    } catch (error) {
      saveDraft();
      const uncertain = outcomeUnknown(error);
      if (uncertain) state.uncertainTargets.add(target);
      const messageText = uncertain ? words.postUnknown : postError(error);
      if (!uncertain && error?.code === 'THREAD_LOCKED') {
        for (const page of state.pages.values()) page.status = 'locked';
        if (target === 'root') closeComposer(false);
        postNotice.textContent = messageText;
        try { await refreshDiscussion(); } catch { renderPage(); }
      } else if (!uncertain && target !== 'root' &&
          (error?.fieldErrors?.replyToCommentId || error?.fieldErrors?.parentCommentId)) {
        if (error.fieldErrors.replyToCommentId && selected) selected.comment.canReply = false;
        if (error.fieldErrors.parentCommentId && selected) selected.root.canReply = false;
        state.posting = false; renderPage(); formStatus.focus({ preventScroll: true });
      } else {
        state.posting = false;
        renderChallenge(messageText);
        if (nameError.textContent || bodyError.textContent) {
          const field = nameError.textContent ? nameInput : bodyInput;
          // The submit handler unlocks the form in finally.
          queueMicrotask(() => {
            if (!field.isConnected || !field.hasAttribute('aria-invalid')) return;
            field.focus({preventScroll:true});
            field.scrollIntoView({block:'center',behavior:'instant'});
          });
        }
      }
    } finally {
      state.posting = false; cancel.disabled = false;
      updateSubmit();
      rootAction.disabled = refresh.disabled = state.pending;
      versionButtons.querySelectorAll('button').forEach(button => { button.disabled = state.pending; });
      more.disabled = persistentMore.disabled = state.pending;
      section.querySelectorAll('.jd-discussion-reply-action').forEach(button => { button.disabled = state.pending; });
      replayLocation();
    }
  }
  if (writeEnabled) {
    rootAction.addEventListener('click', () => openComposer('root', rootAction));
    cancel.addEventListener('click', () => closeComposer());
    verifyRetry.addEventListener('click', () => renderChallenge());
    confirmUnposted.addEventListener('click', () => {
      if (!state.activeTarget || state.pending || state.posting) return;
      const selected = activeReply();
      if (state.activeTarget !== 'root' && (!selected || !canReply(selected.root, selected.comment))) return;
      state.uncertainTargets.delete(state.activeTarget);
      renderChallenge();
    });
    nameInput.addEventListener('input', saveDraft);
    bodyInput.addEventListener('input', saveDraft);
    category.addEventListener('change', () => { categoryPrompt(); saveDraft(); });
    spoiler.addEventListener('change', () => { updateNote(); saveDraft(); });
    subscriptionOptIn.addEventListener('change', () => { emailLabel.hidden = subscriptionEmail.hidden = !subscriptionOptIn.checked; saveDraft(); });
    subscriptionEmail.addEventListener('input', saveDraft);
    form.addEventListener('submit', submitDraft);
  }
  async function loadVersion(guideVersion) {
    if (state.pending || state.posting) return false;
    const cached = state.pages.get(guideVersion);
    if (cached) {
      state.activeVersion = guideVersion;
      saveDraft(); message(); renderPage();
      return true;
    }
    busy(true); message('loading');
    try {
      const response = await read(guideVersion, null);
      saveDraft(); rememberPersistent(response);
      const roots = response.currentVersion.comments;
      state.pages.set(guideVersion, {
        status: response.thread.status, comments: roots, seen: new Set(roots.map(root => root.id)),
        nextCursor: response.currentVersion.nextCursor, dayTotals: response.currentVersion.dayTotals, weekDeferred: response.currentVersion.weekDeferred,
      });
      if (guideVersion === context.guideVersion && !state.index.length)
        state.index = response.earlierVersions;
      state.activeVersion = guideVersion;
      message();
    } catch (error) {
      readError(error, () => loadVersion(guideVersion).then(ok => {
        if (ok && wantsDiscussion()) followLocation();
      }));
      return false;
    } finally {
      busy(false); renderPage();
    }
    return true;
  }
  async function loadMore(auto=false) {
    const page = state.pages.get(state.activeVersion);
    if (state.pending || state.posting || !(page?.nextCursor || (weekly && page?.weekDeferred))) return;
    saveDraft();
    const guideVersion = state.activeVersion;
    const cursor = page.nextCursor;
    if (auto) page.autoBatches=(page.autoBatches||0)+1;
    const hadFocus = document.activeElement===more;
    const anchor = [...comments.querySelectorAll('.jd-discussion-comment')].find(el=>el.getClientRects().length && el.getBoundingClientRect().bottom>0);
    let firstAdded, failed=false;
    busy(true); more.textContent='正在加载…';
    if (!auto) message();
    try {
      const response = await read(guideVersion, cursor);
      if (cursor && response.currentVersion.nextCursor===cursor) throw Error('REPEATED_CURSOR');
      for (const root of response.currentVersion.comments) {
        const linked = page.comments.find(r=>r.linked && r.id===root.id);
        if (linked) {page.comments.splice(page.comments.indexOf(linked),1); delete linked.linked; page.comments.push(linked); continue;}
        if (!page.seen.has(root.id)) firstAdded ??= root.id;
        if (!page.seen.has(root.id)) { page.comments.push(root); page.seen.add(root.id); }
      }
      page.nextCursor = response.currentVersion.nextCursor;
      page.dayTotals = response.currentVersion.dayTotals;
      page.weekDeferred = false;
      message();
    } catch (error) {
      page.autoStopped=true; failed=error?.name === 'AbortError' ? '加载超时，点此重试' : '加载失败，点此重试';
    } finally {
      busy(false);
      more.textContent=failed || words.loadMore;
      if (!failed) {
        const anchorTop=anchor?.isConnected ? anchor.getBoundingClientRect().top : null;
        renderPage(true);
        const next = firstAdded && document.getElementById('jd-comment-'+firstAdded);
        if (anchorTop!=null) {
          const current = document.getElementById(anchor.id);
          if (current) scrollBy({top:current.getBoundingClientRect().top-anchorTop,behavior:'instant'});
        }
        if (hadFocus && next?.getClientRects().length) next.focus({preventScroll:true});
      }
    }
  }
  function rememberPersistent(response, reset = false) {
    if (state.persistent && !reset) return;
    const page = response.persistent ?? { comments: [], nextCursor: null };
    if (!Array.isArray(page.comments)) throw Error('INVALID_DISCUSSION_RESPONSE');
    state.persistent = { comments: page.comments, seen: new Set(page.comments.map(root => root.id)), nextCursor: page.nextCursor };
  }
  async function loadPersistent() {
    const page = state.persistent;
    if (state.pending || state.posting || !page?.nextCursor) return;
    saveDraft(); busy(true); message('loading');
    try {
      const response = await read(context.guideVersion, page.nextCursor, 'persistent');
      if (!Array.isArray(response.persistent?.comments)) throw Error('INVALID_DISCUSSION_RESPONSE');
      for (const root of response.persistent.comments) if (!page.seen.has(root.id)) { page.comments.push(root); page.seen.add(root.id); }
      page.nextCursor = response.persistent.nextCursor; message();
    } catch (error) { readError(error, loadPersistent); }
    finally { busy(false); renderPage(); }
  }
  refresh.addEventListener('click', manualRefresh);
  persistentMore.addEventListener('click', loadPersistent);
  const anchorParams = new URLSearchParams(location.search);
  const historicalVersion = anchorParams.get('discussionVersion')?.trim();
  const initialVersion = anchorParams.get('discussionScope') !== 'persistent' && historicalVersion && Array.from(historicalVersion).length <= 80 ? historicalVersion : context.guideVersion;
  let locationGeneration = 0;
  let pendingLocation = false;
  let followingLocation = false;
  let locationReplayScheduled = false;
  let initializingLocation = true;
  function replayLocation() {
    if (!pendingLocation || state.pending || state.posting || followingLocation ||
        initializingLocation || locationReplayScheduled) return;
    locationReplayScheduled = true;
    queueMicrotask(() => {
      locationReplayScheduled = false;
      if (pendingLocation && !state.pending && !state.posting && !followingLocation && !initializingLocation)
        followLocation();
    });
  }
  async function locateComment() {
    const run = ++locationGeneration;
    const id = location.hash.slice(1);
    if (!new RegExp('^jd-comment-[0-9a-f]{8}-[0-9a-f-]{27}$', 'i').test(id)) return;
    const key=id.slice('jd-comment-'.length);
    if (!document.getElementById(id)) {
      try {
        await loadTarget(key,new URLSearchParams(location.search).get('discussionScope')==='persistent',()=>run===locationGeneration);
      } catch (error) { readError(error,followLocation); return; }
    }
    if (run === locationGeneration) {
      const match = (filter.value || featured.checked) && findComment(id.slice('jd-comment-'.length));
      if (match && !matchesCategory(match.root)) { filter.value = ''; featured.checked = false; renderPage(); }
      const target = document.getElementById(id);
      if (target) {
        revealComment(target);
        bodyDisclosure.revealTarget(target);
        target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'center', behavior: 'instant' }); return;
      }
    }
    if (run === locationGeneration) postNotice.textContent = words.missing;
  }
  async function followLocation() {
    // Browser history can move while controls are disabled. Keep the latest URL
    // pending and replay it after the active read/post finishes, without overlap.
    pendingLocation = true;
    locationGeneration++;
    if (state.pending || state.posting || followingLocation || initializingLocation) return;
    followingLocation = true;
    pendingLocation = false;
    try {
      const params = new URLSearchParams(location.search); const version = params.get('discussionVersion')?.trim();
      const loaded = await loadVersion(params.get('discussionScope') !== 'persistent' && version && Array.from(version).length <= 80 ? version : context.guideVersion);
      if (loaded && !pendingLocation && !state.pending && !state.posting) await locateComment();
    } finally {
      followingLocation = false;
      replayLocation();
    }
  }
  const wantsDiscussion = () => /^#(?:jd-comment-|jd-public-discussion(?:$|-)|jd-discussion-)/.test(location.hash);
  let started=false, approach;
  function begin() {
    if (started) return;
    started=true;
    approach?.disconnect();
    tools.hidden=false;
    refresh.disabled=false;
    const startVersion = wantsDiscussion() ? initialVersion : context.guideVersion;
    loadVersion(context.guideVersion)
      .then(ok=>!ok || startVersion===context.guideVersion ? ok : loadVersion(startVersion))
      .then(ok=>{
        if (!ok) return;
        if(location.hash==='#jd-public-discussion' && !pendingLocation && Math.abs(mount.getBoundingClientRect().top)<innerHeight)
          mount.scrollIntoView({block:'start',behavior:'instant'});
        return pendingLocation ? undefined : locateComment();
      })
      .finally(()=>{initializingLocation=false;replayLocation();});
  }
  function locationChanged(){
    if (!started) { if(wantsDiscussion()) begin(); return; }
    if (wantsDiscussion() || followingLocation) followLocation();
  }
  window.addEventListener('hashchange',locationChanged);
  window.addEventListener('popstate',locationChanged);
  more.addEventListener('click',()=>loadMore(false));
  function autoEligible(page){
    return !!page?.nextCursor && (page.autoBatches||0)<2 && page.comments.filter(r=>!r.linked).length<60 && !page.autoStopped &&
      !filter.value && !featured.checked && !more.hidden && !state.activeTarget && !state.posting &&
      !state.pending && !followingLocation && !initializingLocation && !document.hidden;
  }
  if ('IntersectionObserver' in window) {
    const tail = new IntersectionObserver(entries=>{
      const page=state.pages.get(state.activeVersion);
      if (entries.at(-1).isIntersecting && autoEligible(page)) loadMore(true);
    },{rootMargin:'0px 0px 160px 0px'});
    tail.observe(more);
  }
  if (wantsDiscussion() || !('IntersectionObserver' in window)) begin();
  else {
    tools.hidden=true;
    refresh.disabled=true;
    function observeApproach(){
      if (started) return;
      approach?.disconnect();
      approach=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)) begin();
      },{rootMargin:Math.round(window.innerHeight)+'px 0px'});
      approach.observe(mount);
    }
    observeApproach();
    window.addEventListener('resize',observeApproach,{passive:true});
  }
})();
