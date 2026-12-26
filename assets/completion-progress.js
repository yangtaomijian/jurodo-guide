(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const panel = byId('completion-progress');
  if (!panel) return;
  const store = 'jurodo.completion.1.3.1.v1';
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
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(store) || 'null');
      if (!raw) return empty();
      if (!Array.isArray(raw.done) || !raw.done.every(k => typeof k === 'string')) throw Error();
      return { done:raw.done, last:typeof raw.last === 'string' ? raw.last : '', full:raw.full === true };
    } catch { saved = false; return empty(); }
  }
  function commit(batch = false) {
    if (!batch) clearReceipt();
    if (saved) {
      try { localStorage.setItem(store, JSON.stringify(state)); }
      catch { saved = false; }
    }
    paint();
  }
  function mark(day, rows, checked) {
    const keys = new Set(state.done);
    for (const row of rows) {
      if (checked) keys.add(row.key);
      else keys.delete(row.key);
    }
    state.done = [...keys];
    state.last = day;
    commit();
  }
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
      full.input.onchange = () => {
        state.full = full.input.checked;
        state.last = id;
        commit();
      };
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
        const moveFocus = box.input.checked && hide.input.checked;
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
    const day = { id, sheet, rows, full, hide, all, tally, badge, onCard, doneNote };
    days.set(id, day);
    all.input.onchange = () => mark(id, day.active, all.input.checked);
    hide.input.onchange = () => paint();
  }

  function labelFor(day) {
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
  let undo;
  function clearReceipt() {
    undo = null;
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
    undo = { ...state };
    const keys = new Set(state.done);
    for (const id of chosen) for (const row of days.get(id).active) keys.add(row.key);
    state.done = [...keys];
    byId('cp-notice').textContent = '已将 ' + chosen.size + ' 天标为已核对。';
    byId('cp-receipt').hidden = false;
    chosen.clear();
    commit(true);
    byId('cp-undo').focus({preventScroll:true});
  };
  byId('cp-undo').onclick = () => {
    if (!undo) return;
    state = undo;
    chosen.clear();
    commit();
    toggle.focus({preventScroll:true});
  };
  function paint() {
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
      day.tally.textContent = '已核对 ' + day.count + ' / ' + day.active.length + ' 组';
      day.doneNote.hidden = !day.complete || !day.hide.input.checked;
      day.all.input.checked = day.complete;
      day.all.input.indeterminate = !!day.count && !day.complete;
      day.badge.textContent = day.onCard.textContent = labelFor(day);
      for (const row of day.rows) {
        const enabled = !row.extra || state.full;
        row.input.disabled = !enabled;
        row.input.checked = enabled && keys.has(row.key);
        row.block.hidden = day.hide.input.checked && (!enabled || row.input.checked);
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
    const last = days.get(state.last);
    const pending = [...days.values()].filter(d => !d.complete);
    const next = last && !last.complete ? last : pending.find(d => d.count) || pending[0];
    const resume = byId('cp-resume');
    resume.hidden = !next;
    if (next) {
      resume.href = '#' + next.sheet.id;
      resume.textContent = (next.count ? '继续核对 ' : '开始核对 ') + next.id + ' →';
    }
    byId('cp-reset').disabled = !state.done.length;
    if (!saved) byId('cp-storage').textContent = '浏览器存储不可用，当前勾选仅在本页有效。';
    updateResults();
    paintBulk();
  }
  const confirm = byId('cp-confirm');
  byId('cp-reset').onclick = () => {
    if (!bulk.hidden) toggle.click();
    confirm.hidden = false;
    byId('cp-cancel').focus();
  };
  function dismiss() { confirm.hidden = true; byId('cp-reset').focus(); }
  byId('cp-cancel').onclick = dismiss;
  confirm.onkeydown = e => { if (e.key === 'Escape') dismiss(); };
  byId('cp-clear').onclick = () => {
    state.done = [];
    state.last = '';
    for (const day of days.values()) day.hide.input.checked = false;
    confirm.hidden = true;
    commit();
    byId('cp-resume').focus();
  };
  function sync() {
    if (!saved) return;
    clearReceipt();
    chosen.clear();
    state = load();
    confirm.hidden = true;
    paint();
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === store) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
  panel.hidden = false;
})();
