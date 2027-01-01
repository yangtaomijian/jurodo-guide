const article = document.querySelector("main.content");
const stages = Array.from(article?.querySelectorAll(".day-stages a") ?? []);
const header = document.getElementById("quarto-header");
const home = header.querySelector(".navbar-brand");
const siteRoot = new URL("./", home.href);
const guideIndexURL = new URL("guide-search.json", siteRoot);
const converterURL = document.currentScript.dataset.converter;
if (document.currentScript.dataset.guideIndex) guideIndexURL.searchParams.set("v", document.currentScript.dataset.guideIndex);
const profileIndexURL = new URL("profile-search.json", siteRoot);
if (document.currentScript.dataset.profileIndex) profileIndexURL.searchParams.set("v", document.currentScript.dataset.profileIndex);
const navTools = header.querySelector(".quarto-navbar-tools");

const themeToggle = navTools.querySelector(".quarto-color-scheme-toggle");
if (themeToggle) {
  const autoTheme = document.getElementById("guide-theme-auto");
  const themePreference = "quarto-color-scheme";
  const syncTheme = () => {
    const label = document.body.classList.contains("quarto-dark") ? "切换至浅色模式" : "切换至深色模式";
    themeToggle.title = label;
    themeToggle.setAttribute("aria-label", label);
    try {
      autoTheme.setAttribute("aria-pressed", String(window.__jdQuartoStorage.getItem(themePreference) === null));
    } catch {
      autoTheme.setAttribute("aria-pressed", "true");
    }
  };
  autoTheme.addEventListener("click", () => {
    const followsDark = matchMedia("(prefers-color-scheme: dark)").matches;
    if (document.body.classList.contains("quarto-dark") !== followsDark) {
      window.quartoToggleColorScheme();
    }
    // Quarto saves manual toggles. Clear that override after applying the system palette.
    window.__jdQuartoStorage.removeItem(themePreference);
    syncTheme();
  });
  themeToggle.after(autoTheme);
  autoTheme.hidden = false;
  syncTheme();
  new MutationObserver(syncTheme).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

const toc = document.querySelector("#quarto-sidebar > #TOC");
if (toc) {
  const sidebar = toc.parentElement;
  const layout = sidebar.parentElement;
  const toolbar = document.createElement("div");
  toolbar.className = "guide-toc-toolbar";
  const title = toc.querySelector("#toc-title");
  toc.setAttribute("aria-labelledby", title.id);

  const close = document.createElement("button");
  close.type = "button";
  close.className = "guide-toc-close";
  close.textContent = "收起";
  close.setAttribute("aria-label", "收起本页目录");
  close.setAttribute("aria-controls", sidebar.id);
  toolbar.append(title, close);
  toc.prepend(toolbar);

  const reopen = document.createElement("button");
  reopen.type = "button";
  reopen.className = "guide-toc-reopen";
  reopen.textContent = "展开目录";
  reopen.setAttribute("aria-controls", sidebar.id);
  reopen.hidden = true;
  sidebar.after(reopen);

  // Match the desktop TOC follow behavior used by DW, PW and KT.
  const desktop = window.matchMedia("(min-width: 992px)");
  let followPaused = false;
  let followFrame = 0;
  function followActive() {
    followFrame = 0;
    if (!desktop.matches || followPaused || !sidebar.getClientRects().length ||
        getComputedStyle(sidebar).visibility === "hidden") return;
    let active = toc.querySelector("a.nav-link.active");
    while (active && !active.getClientRects().length) {
      active = active.closest("li")?.parentElement?.closest("li")?.querySelector(":scope > a.nav-link");
    }
    if (!active) return;
    const rail = sidebar.getBoundingClientRect();
    const link = active.getBoundingClientRect();
    const top = Math.max(rail.top, toolbar.getBoundingClientRect().bottom) + 24;
    const bottom = rail.bottom - 24;
    const delta = link.height > bottom - top || link.top < top ? link.top - top
      : link.bottom > bottom ? link.bottom - bottom : 0;
    const next = Math.max(0, Math.min(sidebar.scrollHeight - sidebar.clientHeight, sidebar.scrollTop + delta));
    if (Math.abs(next - sidebar.scrollTop) > 1) sidebar.scrollTo({ top: next, behavior: "instant" });
  }
  function queueFollow() {
    if (!followFrame) followFrame = requestAnimationFrame(followActive);
  }
  function pauseFollow() {
    if (desktop.matches) followPaused = true;
  }
  function resumeFollow() {
    followPaused = false;
    queueFollow();
  }
  sidebar.addEventListener("pointerenter", (event) => {
    if (event.relatedTarget === reopen && reopen.hidden) return;
    pauseFollow();
  });
  sidebar.addEventListener("pointerdown", pauseFollow, { passive: true });
  sidebar.addEventListener("wheel", pauseFollow, { passive: true });
  toc.addEventListener("focusin", (event) => {
    if (event.target.closest("a.nav-link")) pauseFollow();
  });
  const readingInput = (event) => {
    if (desktop.matches && (article?.contains(event.target) || event.target.closest?.("footer.footer"))) resumeFollow();
  };
  document.addEventListener("wheel", readingInput, { capture: true, passive: true });
  document.addEventListener("touchstart", readingInput, { capture: true, passive: true });
  document.addEventListener("pointerdown", (event) => {
    if (desktop.matches && event.target === document.documentElement) resumeFollow();
  }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (!desktop.matches || !["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key) ||
        event.target.closest?.('input, textarea, select, [contenteditable="true"], #kt-search-dialog')) return;
    if (article?.contains(event.target) || event.target === document.body || event.target === document.documentElement) resumeFollow();
  });
  toc.addEventListener("click", (event) => {
    if (desktop.matches && event.target.closest("a.nav-link")) resumeFollow();
  });
  new MutationObserver(queueFollow).observe(toc, { subtree: true, attributes: true, attributeFilter: ["class"] });
  const followResize = new ResizeObserver(queueFollow);
  followResize.observe(sidebar);
  followResize.observe(toc);
  sidebar.addEventListener("scroll", queueFollow, { passive: true });
  window.addEventListener("resize", queueFollow);
  window.addEventListener("quarto-sectionChanged", queueFollow);
  desktop.addEventListener("change", resumeFollow);

  const storageKey = "jurodo-toc-collapsed";
  function showToc(collapsed) {
    layout.toggleAttribute("data-toc-collapsed", collapsed);
    close.setAttribute("aria-expanded", String(!collapsed));
    reopen.setAttribute("aria-expanded", String(!collapsed));
    reopen.hidden = !collapsed;
    queueFollow();
  }

  function restoreToc() {
    try { showToc(sessionStorage.getItem(storageKey) === "1"); } catch {}
  }

  function setTocCollapsed(collapsed) {
    showToc(collapsed);
    try { sessionStorage.setItem(storageKey, collapsed ? "1" : "0"); } catch {}
    (collapsed ? reopen : close).focus({ preventScroll: true });
    if (!collapsed) resumeFollow();
  }

  const measureHeader = () => {
    layout.style.setProperty("--guide-header-height", `${header.getBoundingClientRect().height}px`);
  };
  measureHeader();
  new ResizeObserver(measureHeader).observe(header);
  showToc(false);
  restoreToc();
  window.addEventListener("pageshow", restoreToc);
  close.addEventListener("click", () => setTocCollapsed(true));
  reopen.addEventListener("click", () => setTocCollapsed(false));
}

function targetFor(hash) {
  if (!hash) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

function revealLocation(hash) {
  const target = targetFor(hash);
  let opened = false;
  for (let panel = target?.closest("details"); panel; panel = panel.parentElement.closest("details")) {
    if (!panel.open) {
      panel.open = true;
      opened = true;
    }
  }
  if (opened) target.scrollIntoView();
  return target;
}

function updateStage(section) {
  const current = section
    ? stages.find((link) => (link.dataset.stage || link.hash.slice(1)) === section.id)
    : stages[0];
  for (const link of stages) {
    if (link === current) {
      if (!link.hasAttribute("aria-current")) link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function updateStageFromHash() {
  const target = targetFor(location.hash);
  updateStage(target?.closest("main > section.level2"));
}

const dateNav = document.querySelector('#quarto-header .nav-link[href$="/guide/"], #quarto-header .nav-link[href$="/guide/index.html"]');
const dateSections = ["guide/lunch-calendar.html", "guide/side-stories.html"];
if (dateNav && (article?.querySelector(".day-pager") || dateSections.some((path) => location.pathname === new URL(path, siteRoot).pathname))) {
  dateNav.setAttribute("aria-current", "location");
}

const currentMenuItem = Array.from(header.querySelectorAll(".dropdown-item[href]"))
  .find((link) => link.pathname === location.pathname);
if (currentMenuItem) {
  currentMenuItem.setAttribute("aria-current", "page");
  currentMenuItem.classList.add("active");
  currentMenuItem.closest(".dropdown").querySelector(".dropdown-toggle").classList.add("active");
}

article?.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!event.defaultPrevented && link?.hash && link.origin === location.origin && link.pathname === location.pathname) {
    revealLocation(link.hash);
  }
});
window.addEventListener("hashchange", () => {
  revealLocation(location.hash);
  updateStageFromHash();
});
const initialHash = location.hash;
const initialTarget = revealLocation(initialHash);
updateStageFromHash();

if (initialTarget && document.body.classList.contains("notransition")) {
  // Quarto resets the scroll in Safari while initializing the theme.
  const restoreAnchor = new MutationObserver(() => {
    if (document.body.classList.contains("notransition")) return;
    restoreAnchor.disconnect();
    requestAnimationFrame(() => {
      if (location.hash === initialHash && window.scrollY === 0) initialTarget.scrollIntoView();
    });
  });
  restoreAnchor.observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

if (stages.length) {
  const sections = Array.from(article.querySelectorAll(":scope > section.level2"));
  let scheduled = false;
  window.addEventListener("scroll", () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const readingLine = header.getBoundingClientRect().bottom + 20;
      updateStage(sections.findLast((section) => section.getBoundingClientRect().top <= readingLine));
      scheduled = false;
    });
  }, { passive: true });
}

const launcher = document.querySelector("#kt-search-launcher");
const dialog = document.querySelector("#kt-search-dialog");
const form = document.querySelector("#kt-search-form");
const input = document.querySelector("#kt-search-input");
const results = document.querySelector("#kt-search-results");
const status = document.querySelector("#kt-search-status");
navTools.append(launcher);
launcher.hidden = false;

// Fold both index text and queries; never rewrite labels or anchors shown to players.
const foldSearchScript = (value) => convertSearchText ? convertSearchText(value) : value;
// The checklist also uses normalize synchronously in its own finder.
let convertSearchText = globalThis.OpenCC?.Converter({ from: "tw", to: "cn" });
let converterPromise;
function loadConverter() {
  if (convertSearchText) return;
  converterPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = converterURL;
    const deadline = setTimeout(() => script.onerror(), 8000);
    script.onload = () => { clearTimeout(deadline); resolve(); };
    script.onerror = () => { clearTimeout(deadline); script.remove(); reject(Error("Converter unavailable")); };
    document.head.append(script);
  }).then(() => {
    convertSearchText = OpenCC.Converter({ from: "tw", to: "cn" });
  }).catch((error) => {
    converterPromise = undefined;
    throw error;
  });
  return converterPromise;
}
const normalize = (value) => foldSearchScript(value.normalize("NFKC").toLowerCase().trim().replace(/\s+/g, " "));
const resultLimit = 30;
let entriesPromise, indexPromise;
let queryVersion = 0;

function prepareIndex(entries) {
  return entries.map((entry) => ({
    ...entry,
    label: normalize(entry.name).replace(/^d\d+\s+(?:·\s+)?/, "").replace(/[?!。]+$/, ""),
    aliases: normalize(entry.aliases ?? "").replace(/[?!。]+(?= |$)/g, ""),
    locator: normalize(entry.name + " " + entry.context),
    words: normalize([entry.day, entry.name, entry.context, entry.aliases, entry.terms].join(" ")),
  }));
}

function loadEntries() {
  entriesPromise ??= window.guide7.json(guideIndexURL)
    .catch((error) => {
      entriesPromise = undefined;
      throw error;
    });
  return entriesPromise;
}

function loadIndex() {
  indexPromise ??= Promise.all([loadEntries(), window.guide7.json(profileIndexURL).catch(() => []), loadConverter()])
    .then(([entries, profiles]) => prepareIndex(entries.concat(profiles)))
    .catch((error) => {
      indexPromise = undefined;
      throw error;
    });
  return indexPromise;
}

// Shared with the checklist finder. Only interpret complete date + count queries.
function completionQuery(value, selectedDay = "") {
  const text = normalize(value).replace(/^为什么\s*/, "").replace(/\?$/, "")
    .replace(/^第?\s*(\d+)\s*天/, "d$1 ");
  const date = text.match(/^d\s*0*(\d+)/);
  const day = date ? "D" + date[1] : selectedDay;
  if (!day) return null;
  const rest = text.slice(date?.[0].length || 0).replace(/\s/g, "").replace(/^(?:完成度|进度|百分比)/, "");
  const percent = rest.match(/^(卡在|卡|只有|还停在|停在|是)?(\d{1,3})%(?:怎么办|还差几项|差几项|怎么补)?$/);
  if (percent) return { day, percent: Number(percent[2]), stuck: !!percent[1]?.startsWith("卡") };
  const missing = rest.match(/^(?:还)?(?:差|少|缺|漏了?)(\d{1,3}|[一二两三四五六七八九十])(?:个)?项(?:怎么办|怎么补)?$/);
  if (!missing) return null;
  const number = missing[1].replace("两", "二");
  return { day, missing: /^\d+$/.test(number) ? Number(number) : "零一二三四五六七八九十".indexOf(number) };
}

function completionAnswer(request, title) {
  // The two views use the same day heading. Never count checklist groups as game items.
  const totals = title.normalize("NFKC").match(/([\d/]+)\s*项$/)?.[1].split("/").map(Number);
  if (!totals) return null;
  const lines = [];
  for (const [index, total] of totals.entries()) {
    const done = request.missing == null ? Math.ceil(request.percent * total / 100) : total - request.missing;
    const percent = Math.floor(done * 100 / total);
    if (done < 0 || done > total || (request.percent != null && percent !== request.percent)) continue;
    const mode = totals.length === 1 ? "" : index ? "完整剧情 " : "原版中文 ";
    if (mode && !index && percent === 100) {
      lines.push("原版中文 100% 代表至少 15 项，切回中文后仍可能未满 20 项");
    } else {
      lines.push(mode + percent + "% · " + done + " / " + total + " 项" +
        (done === total ? "，已满" : "，还差 " + (total - done) + " 项"));
    }
  }
  return lines.join("；");
}

function completionMismatch(request) {
  if (!/^D([1-9]|[12]\d|3[0-5])$/.test(request.day)) return "请输入 D1 到 D35 之间的日期。";
  if (request.percent > 100) return "计数可能超过当天总数。超过 100% 时不推算缺项，请查看「日期完成度」。";
  return request.day + " 的清单与这个数值不匹配，请核对日期、百分比和游戏版本。";
}

// Translate complete player questions into existing index terms. Keep unknown
// qualifiers, dates and numbers intact so a near miss cannot imply an answer.
function guideQuestion(query, entries) {
  if (query.length > 128) return query;
  const literal = query.replace(/^(?:请问(?:一下)?|想问一下|我想知道|麻烦问下)[ ,、]*/, "")
    .replace(/[?!。]+$/, "").trim()
    .replace(/第([一二三四五六七八九]|[一二三]?十[一二三四五六七八九]?)天/g, (_, n) => {
      const digit = s => "零一二三四五六七八九".indexOf(s);
      const [a, b] = n.split("十");
      return "d" + (b === undefined ? digit(a) : (a ? digit(a) : 1) * 10 + digit(b)) + " ";
    });
  // A final particle may be part of a choice. D21 行啊 and 可以啊 lead to different scenes.
  const text = literal.replace(/[呢呀啊吗]$/, "");
  if (entries && literal !== text) {
    const dated = literal.replace(/^第?(\d+)天/, "d$1").match(/^d0*(\d+) *(.*)$/);
    const key = dated ? dated[2] : literal;
    if (key && entries.some(e => (!dated || e.day === "D" + dated[1]) &&
        (e.label === key || (" " + e.aliases + " ").includes(" " + key + " ")))) return literal;
  }
  const q = text.replace(/ /g, "").replace(/^第?(\d+)天/, "d$1")
    .replace(/要?怎么(?:样)?|如何|怎样/, "怎么").replace(/在哪[里儿]/, "在哪");
  const feature = q.match(/时间线|时间轴|图库|画廊|隐藏分支检测|无限午休/);
  if (feature) {
    const subject = feature[0].replace("时间轴", "时间线");
    const action = q.replace(feature[0] + "功能", feature[0]).replace(feature[0], "");
    if (/^(?:怎么|在哪|什么时候)(?:才能|才可以|能|可以)?(?:解锁|开启|打开|开|购买|买到?)$|^在哪$|^解锁条件$|^(?:解锁)?(?:需要|要|花)多少gp$/.test(action)) {
      return "解锁" + subject + "功能";
    }
  }
  if (/^(?:剧情缩短怎么(?:开|开启|设置)|怎么(?:开|开启|设置)剧情缩短)$/.test(q)) return "剧情缩短";
  if (/^(?:我的)?gp(?:不够了?|不足|怎么赚|怎么刷|怎么获得|从哪来)(?:怎么办)?$|^怎么(?:赚|刷|获得)gp$/.test(q)) return "手头的钱够不够";
  if (/^(?:游戏)?存档(?:文件夹?)?(?:在哪|怎么(?:导入|检查|检测|体检))$|^怎么(?:导入|检查|检测|读取?)(?:游戏)?存档$/.test(q)) return "存档体检";
  if (/^怎么(?:批量勾选(?:日期)?|(?:导入|导出|备份|恢复|同步)(?:补收)?进度|把存档同步到补收进度)$/.test(q)) return "补收进度";
  if (/^(?:时间线)?怎么(?:补收|补漏|查缺项|到100%)$/.test(q)) return "时间线100%补收";
  if (/^(?:怎么|在哪)(?:查看|看|显示)(?:时间线)?(?:百分比|完成度)$/.test(q)) return "百分比显示条件";
  if (/^(?:我的)?(?:时间线)?(?:不显示|没有显示|没有|看不到)(?:时间线)?(?:百分比|完成度)$/.test(q.replace("为什么", ""))) return "百分比显示条件";
  const directory = q.match(/^(?:怎么|在哪|哪里)(?:看|查看|找)(cg|图库|画廊|人物资料|角色资料|成就|午休地图)$/);
  if (directory) return directory[1];
  const back = q.match(/^怎么(?:快速)?(?:回到|返回|跳回)(d\d+|第?\d+天)$/);
  if (back) return "回到 " + back[1];
  const lunch = q.match(/^(d\d+)的?午休(?:去哪里?|怎么选|在哪|攻略|有什么)$/);
  if (lunch) return lunch[1] + " 午休";
  const dated = text.replace(/第?(\d+)天/, "d$1 ").match(/^(?:为什么 *)?(?:我的? *)?(d *\d+)(.*)$/);
  const remaining = dated?.[2].replace(/ /g, "").match(/^还?[差缺少](\d{1,3}|[一二两三四五六七八九十])(?:个项?|项)(?:怎么办|怎么补)?$/);
  if (remaining) return dated[1] + " 还差" + remaining[1] + "项";
  const progress = dated?.[2].replace(/ /g, "").match(/^的?(?:完成度|进度|百分比)?(?:一直)?(卡在|卡|只有|停在|还停在|是)?(\d{1,3}%)(?:了)?(?:怎么办|怎么补|怎么补满|还差几项|还差什么|怎么到100%|为什么还没满)?$/);
  if (progress) return dated[1] + " " + (progress[1] || "") + progress[2];
  const person = q.match(/^([\u4e00-\u9fff]{2,5}?)(?:的|今年)?(几岁|多大|真名|师傅|师父|血型|年龄|工龄)(?:了|是谁|是多少|是什么|叫什么)?$/);
  if (person) return person[1] + person[2].replace("师父", "师傅");
  return text || query;
}

function findMatches(entries, query) {
  query = guideQuestion(query, entries);
  const request = completionQuery(query);
  if (request) {
    const href = "collectibles/timeline-completion.html#completion-" + request.day.toLowerCase();
    const day = entries.find(entry => entry.href === href);
    const answer = day && completionAnswer(request, day.name);
    if (!answer) return [];
    const matches = [{ entry: { ...day, context: answer + " · 查看补收清单" }, score: 5 }];
    if (request.day === "D27" && (request.percent === 93 || request.missing === 2)) {
      const faq = entries.find(entry => entry.href === href + "-93");
      if (faq) {
        const first = request.stuck || request.missing === 2;
        const hit = { entry: { ...faq, context: answer + " · 优先核对" }, score: first ? 6 : 4 };
        if (first) matches.unshift(hit);
        else matches.push(hit);
      }
    }
    return matches;
  }
  // Accept the date forms players type, without changing displayed guide text.
  query = query.replace(/第?\s*0*(\d+)\s*天/g, "d$1")
    .replace(/\bd0+(\d+)\b/g, "d$1")
    .replace(/^(?:为什么\s*)?(d\d+)\s*只有\s*(\d+%)\??$/, "$1 $2");
  const parts = (query.match(/d\d+|#\d+|(?:(?!d\d+)[^\s#])+/g) ?? []).filter((part) => part !== "·");
  if (!parts.length) return [];
  const day = parts.find((part) => /^d\d+$/.test(part));
  const dayPage = day ? "guide/" + day + ".html" : "";
  const galleryQuery = parts.length > 1 && parts.some((part) => part === "图库" || part === "画廊");
  const terms = galleryQuery ? parts.filter((part) => part !== "图库" && part !== "画廊") : parts;
  const phrase = terms.filter((part) => part !== day).join(" ");
  const wholePhrase = " " + phrase + " ";
  // Match whole questions only. Adding these as searchable substrings would
  // also add the display rule to unrelated searches for 进度 or 条件.
  const question = query.replaceAll(" ", "").replace(/\?$/, "").replace(/^为什么/, "").replace(/^时间线/, "");
  const percentOverview = !day && (query === "完成度" ||
    /^(?:百分比|(?:当天)?进度百分比|百分比进度)$/.test(question) ||
    /^(?:没有显示|没有|看不到|怎么显示)(?:百分比|完成度)$/.test(question) ||
    /^(?:百分比|完成度)(?:不显示|怎么显示|显示条件|怎么看)$/.test(question));
  const rules = terms.map((part) => /^(?:d|#)\d+$/.test(part)
    ? new RegExp("(?:^|[^a-z0-9])" + part + "(?![a-z0-9])")
    : part);
  const matches = [];
  for (const entry of entries) {
    if (galleryQuery && !entry.gallery) continue;
    if (day && entry.day && entry.day.toLowerCase() !== day) continue;
    if (day && phrase === "午休" && !entry.href.startsWith("guide/" + day)) continue;
    const contains = (field) => rules.every((rule) => typeof rule === "string" ? field.includes(rule) : rule.test(field));
    const displayRule = percentOverview && entry.href === "mechanics/timeline.html#percent";
    if (!displayRule && !contains(entry.words)) continue;
    const exactLabel = phrase && entry.label === phrase;
    const exactAlias = phrase && (" " + entry.aliases + " ").includes(wholePhrase);
    // An exact directory name or alias is navigation intent, ahead of
    // incidental aliases on individual rewards, scenes and endings.
    const profile = !day && exactAlias && entry.profile === "name";
    const score = profile ? 11 : entry.profile && day ? 0
      : entry.profile && phrase && entry.label.endsWith("· " + phrase) ? 2
      : !entry.href.includes("#") && (exactLabel || exactAlias) ? (day || !entry.day ? 10 : 6)
      : entry.achievement && (exactLabel || exactAlias) ? (exactLabel ? 9 : 8)
      : (entry.ending || entry.titleArt) && exactLabel ? 8
      : entry.gallery && exactLabel ? 7
      : entry.href === dayPage && (parts.length === 1 || exactLabel) ? 6
      : day && entry.choice && exactLabel ? 6
      : exactLabel ? 5
      : entry.choice && exactAlias ? (day ? 5 : 4)
      : displayRule ? 4
      : exactAlias && !entry.profile ? 3
      : phrase && entry.label.includes(phrase) ? 2
      : contains(entry.locator) ? 1 : 0;
    matches.push({ entry, score });
  }
  return matches.sort((a, b) => b.score - a.score);
}

function profileExcerpt(entry, query) {
  const body = entry.terms.replace(/\s+/g, " ").trim();
  const normalized = normalize(body);
  const word = query.split(" ").sort((a,b) => b.length - a.length).find(part => normalized.includes(part));
  const start = word ? Math.max(0, normalized.indexOf(word) - 18) : 0;
  return (start ? "…" : "") + body.slice(start, start + 68) + (start + 68 < body.length ? "…" : "");
}

async function updateResults() {
  const version = ++queryVersion;
  const rawQuery = input.value.trim();
  results.replaceChildren();
  status.textContent = rawQuery ? "正在搜索…" : "";
  if (!rawQuery) return;

  const slow = setTimeout(() => {
    if (version === queryVersion && dialog.open) status.textContent = "正在加载攻略索引，可以继续输入…";
  }, 600);
  try {
    const entries = await loadIndex();
    if (version !== queryVersion || !dialog.open) return;
    const query = normalize(window.guide7.query(foldSearchScript(rawQuery)));
    const matches = findMatches(entries, query);
    for (const { entry } of matches.slice(0, resultLimit)) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      const name = document.createElement("strong");
      link.href = new URL(entry.href, siteRoot);
      name.textContent = entry.name;
      link.append(name);
      if (entry.context) {
        const context = document.createElement("small");
        context.textContent = entry.profile ? entry.context + " · " + profileExcerpt(entry, query) : entry.context;
        link.append(context);
      }
      item.append(link);
      results.append(item);
    }
    if (matches.length > resultLimit) {
      status.textContent = "找到 " + matches.length + " 项，显示前 " + resultLimit + " 项。可加日期缩小范围。";
    } else {
      const request = !matches.length && completionQuery(guideQuestion(query));
      status.textContent = matches.length ? "找到 " + matches.length + " 项" :
        request ? completionMismatch(request) : "攻略中没有找到。试试游戏原话或日期。";
      if (!matches.length && !request) {
        window.guideSuggest8?.empty(input, rawQuery, foldSearchScript(rawQuery), suggestion =>
          findMatches(entries,normalize(window.guide7.query(foldSearchScript(suggestion)))).length > 0);
      }
      if (!matches.length && window.__jdDiscussionRuntime?.transport?.readSummary) {
        if (rawQuery.length > 64) {
          status.append(" 缩短到 64 个字符以内，还可以搜索讨论区。");
        } else {
          const ask = document.createElement("button");
          ask.type = "button";
          ask.textContent = "去讨论区搜索";
          ask.onclick = () => {
            const url = new URL("discussions.html", siteRoot);
            url.hash = "jd-search=" + encodeURIComponent(rawQuery);
            dialog.close("result");
            location.assign(url);
          };
          const row = document.createElement("span");
          row.className = "kt-search-discussion";
          row.append(ask, "玩家留言仅供参考，可能含剧透。");
          status.append(row);
        }
      }
    }
  } catch {
    if (version === queryVersion && dialog.open) {
      status.textContent = "暂时无法加载搜索，请检查网络。";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "重新搜索";
      retry.onclick = () => { input.focus(); updateResults(); };
      status.append(" ", retry);
    }
  } finally {
    clearTimeout(slow);
  }
}

launcher.addEventListener("click", () => {
  dialog.showModal();
  input.focus();
  if (input.value) updateResults();
  // Start the download while the player is typing. Leave ordinary reading
  // and achievement previews alone, including on data-saving connections.
  else if (!navigator.connection?.saveData) loadIndex().catch(() => {});
});
// The isolated save reader opens search here without fetching the guide index itself.
if (location.hash === "#kt-search-launcher") launcher.click();
document.querySelector("#kt-search-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing) {
    event.preventDefault();
    dialog.close();
  }
});
dialog.addEventListener("close", () => {
  ++queryVersion;
  if (dialog.returnValue !== "result") launcher.focus({ preventScroll: true });
  dialog.returnValue = "";
});
input.addEventListener("input", (event) => {
  if (!event.isComposing) updateResults();
});
input.addEventListener("compositionend", updateResults);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const first = results.querySelector("a");
  if (first) first.click();
  else if (status.querySelector("button")) updateResults();
});
results.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  dialog.close("result");
  if (link.pathname !== location.pathname || !link.hash) return;
  const target = revealLocation(link.hash);
  if (target) {
    const focusTarget = target.querySelector("h2, h3, h4, summary") || target;
    focusTarget.setAttribute("tabindex", "-1");
    focusTarget.focus({ preventScroll: true });
    updateStage(target.closest("main > section.level2"));
  }
});

const achievementPreview = document.querySelector("#achievement-preview");
const previewLinks = article?.querySelectorAll("a.achievement-ref, a.gallery-ref") ?? [];
if (previewLinks.length) {
  const previewTitle = achievementPreview.querySelector("strong");
  const previewLocation = achievementPreview.querySelector("small");
  const previewTrigger = achievementPreview.querySelector(".achievement-preview-trigger");
  const previewReplay = achievementPreview.querySelector(".achievement-preview-replay");
  const previewTouch = achievementPreview.querySelector(".achievement-preview-touch");
  let activePreview;
  let dismissTimer;
  let pressedLink;
  let pointerType = "";

  function dismissPreview() {
    clearTimeout(dismissTimer);
    if (!activePreview) return;
    if (activePreview.description === null) activePreview.link.removeAttribute("aria-describedby");
    else activePreview.link.setAttribute("aria-describedby", activePreview.description);
    activePreview = undefined;
    achievementPreview.hidden = true;
  }

  function placePreview() {
    if (!activePreview) return;
    const anchor = activePreview.link.getBoundingClientRect();
    const margin = 12;
    const gap = 6;
    const headerBottom = header.getBoundingClientRect().bottom;
    if (!anchor.width || anchor.bottom <= headerBottom || anchor.top >= innerHeight) {
      dismissPreview();
      return;
    }
    const below = innerHeight - anchor.bottom - gap - margin;
    const above = anchor.top - Math.max(headerBottom, margin) - gap;
    achievementPreview.style.maxHeight = Math.max(above, below) + "px";
    const { width, height } = achievementPreview.getBoundingClientRect();
    achievementPreview.style.left = Math.max(margin, Math.min(anchor.left, innerWidth - width - margin)) + "px";
    achievementPreview.style.top = (height <= below || below >= above
      ? anchor.bottom + gap : anchor.top - gap - height) + "px";
  }

  function showPreview(link, kind) {
    clearTimeout(dismissTimer);
    if (activePreview?.link === link && activePreview.kind === kind) return;
    dismissPreview();
    const description = link.getAttribute("aria-describedby");
    const request = { link, kind, description };
    const url = new URL(link.href);
    const target = url.pathname.slice(siteRoot.pathname.length) + url.hash;
    activePreview = request;
    link.setAttribute("aria-describedby", [description, achievementPreview.id].filter(Boolean).join(" "));
    previewTitle.textContent = link.textContent.trim();
    previewLocation.textContent = "";
    previewTrigger.textContent = "";
    previewReplay.textContent = "";
    previewTouch.textContent = link.classList.contains("gallery-ref")
      ? url.hash.startsWith("#cg-") ? "再点一次查看补看方式" : "再点一次查看回放条目"
      : "再点一次查看成就";
    previewTouch.hidden = kind !== "touch";
    achievementPreview.hidden = false;
    achievementPreview.scrollTop = 0;
    placePreview();

    loadEntries().then((entries) => {
      if (activePreview !== request) return;
      const entry = entries.find((item) => item.href === target);
      if (!entry?.preview) return;
      previewTitle.textContent = entry.name;
      previewLocation.textContent = entry.preview.location;
      previewTrigger.textContent = entry.preview.trigger;
      previewReplay.textContent = entry.preview.replay;
      placePreview();
    }).catch(() => {});
  }

  function leavePreview() {
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      if (activePreview?.kind === "mouse" && !achievementPreview.matches(":hover") &&
          !activePreview.link.matches(":hover")) dismissPreview();
    }, 220);
  }

  for (const link of previewLinks) {
    const icon = document.createElement("i");
    icon.className = "bi bi-card-text achievement-preview-icon";
    icon.setAttribute("aria-hidden", "true");
    link.prepend(icon);

    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") showPreview(link, "mouse");
    });
    link.addEventListener("pointerleave", leavePreview);
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) showPreview(link, "keyboard");
    });
    link.addEventListener("blur", () => {
      if (activePreview?.link === link && activePreview.kind === "keyboard") dismissPreview();
    });
    link.addEventListener("pointerdown", (event) => {
      pressedLink = link;
      pointerType = event.pointerType;
    });
    link.addEventListener("pointercancel", () => { pressedLink = undefined; });
    link.addEventListener("click", (event) => {
      const kind = pressedLink === link ? pointerType : event.pointerType;
      pressedLink = undefined;
      pointerType = "";
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.detail && (kind === "touch" || kind === "pen") &&
          (activePreview?.link !== link || activePreview.kind !== "touch")) {
        event.preventDefault();
        showPreview(link, "touch");
        return;
      }
      dismissPreview();
    });
  }

  achievementPreview.addEventListener("pointerenter", () => clearTimeout(dismissTimer));
  achievementPreview.addEventListener("pointerleave", leavePreview);
  document.addEventListener("pointerdown", (event) => {
    if (activePreview && !activePreview.link.contains(event.target) &&
        !achievementPreview.contains(event.target)) dismissPreview();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") dismissPreview();
  });
  window.addEventListener("hashchange", dismissPreview);
  window.addEventListener("pagehide", dismissPreview);
  window.addEventListener("scroll", placePreview, { capture: true, passive: true });
  window.addEventListener("resize", placePreview);
}
