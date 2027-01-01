// Run after `quarto render`: exercises the same functions used by the browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/guide-lookup.js'), 'utf8');
const context = { OpenCC: require("../assets/vendor/opencc-js/t2cn.js") };
vm.createContext(context);
vm.runInContext(source.slice(source.indexOf('const foldSearchScript ='), source.indexOf('async function updateResults()')) + '\nthis.search=(rows,q)=>findMatches(rows,normalize(q));', context);
const guideFile = process.env.GUIDE_SEARCH_INDEX || path.join(root, '_site/guide-search.json');
const rows = JSON.parse(fs.readFileSync(guideFile));
const profiles = JSON.parse(fs.readFileSync(process.env.PROFILE_SEARCH_INDEX || path.join(path.dirname(guideFile), 'profile-search.json')));
const allRows = rows.concat(profiles);
const prepared = context.prepareIndex(allRows);
let count = 0;
function top(query, href) {
  assert.equal(context.search(prepared, query)[0]?.entry.href, href, query); count++;
}
const cast = JSON.parse(fs.readFileSync(path.join(root, 'assets/jd-discussion-badges.json'))).characters;
for (const [id,[name]] of Object.entries(cast)) top(name, 'background/profiles.html#'+id);
top('穴盛龙雄','background/profiles.html#anamori');
top('北野门左卫门','background/profiles.html#kitanomon');
top('人物一览', 'background/characters.html');
top('人物志', 'background/profiles.html');
top('世界志', 'background/world.html');
for (const entry of profiles.filter(r => r.profile === 'name' && r.href.startsWith('background/world.html#'))) {
  top(entry.name, entry.href);
}
top('獸神祭', 'background/world.html#festival');
top('十米外', 'background/world.html#heart/r17');
top('公司高层取消了行程', 'background/world.html#diet/r9');
top('人物对读', 'background/profiles.html');
for (const [query, fragment] of [
  ['飞立', 'bunji/r15'], ['任凭主角一再', 'buchi/r23/protagonist'],
  ['两人在一起时家里的食材', 'kumade/r37/kumade-f0'], ['六项前置条件', 'kumade/r26'],
  ['文治进公司时就有心留下', 'kumade/r28/bunji']
]) {
  const result = context.search(prepared, query).find(({entry}) => entry.href === 'background/profiles.html#' + fragment);
  assert.ok(result, query);
  assert.ok((result.entry.context + context.profileExcerpt(result.entry, query)).includes(query), query);
  count++;
}
top('文治资料', 'background/profiles.html#bunji');
top('穴盛龙雄资料', 'background/profiles.html#anamori');
top('北野门左卫门资料', 'background/profiles.html#kitanomon');
top('斗次郎年龄', 'background/characters.html#tojiro');
top('D26 笹吉 便当', 'guide/d26.html#before-lunch');
for (let day = 1; day <= 35; day++) {
  for (const query of [`D${day}`, `d${String(day).padStart(2,'0')}`, `第${day}天`]) top(query, `guide/d${day}.html`);
}
for (const [query,href] of [
  ['GP','mechanics/gp.html'],['gp','mechanics/gp.html'],['ＧＰ','mechanics/gp.html'],
  ['午休','guide/lunch-calendar.html'],['自由午休','guide/lunch-calendar.html'],
  ['D18 文治','guide/d18.html#with-bunji'],['D18 斗次郎','guide/d18.html#with-tojiro'],['D18 熊手','guide/d18.html#with-kumade'],['D18 笹吉','guide/d18.html#with-sasakichi'],
  ['CG','collectibles/gallery.html'],['画廊','collectibles/gallery.html'],['图库','collectibles/gallery.html'],
  ['全成就','collectibles/achievements.html'],['成就','collectibles/achievements.html'],
  ['结局','guide/endings.html'],['时间线','mechanics/timeline.html'],['精翻','/#guide-version'],
  ['D2 午休','guide/d2-lunch.html'],['D02午休','guide/d2-lunch.html'],['第2天 午休','guide/d2-lunch.html'],
  ['Ｄ１７','guide/d17.html'],
  ['友好地腕力','guide/d29-lunch.html#arm-wrestle-tojiro'],
  ['友好地扳手腕','guide/d29-lunch.html#arm-wrestle-tojiro'],
  ['D29 友好地腕力','guide/d29-lunch.html#arm-wrestle-tojiro'],
  ['D7 和斗次郎过','guide/d7.html#with-tojiro'],
  ['第七天 和斗次郎一起度過','guide/d7.html#with-tojiro'],
  ['D15 在偷听','guide/d15.html#admit-eavesdropping'],
  ['在偷看','guide/d15.html#admit-eavesdropping'],
  ['D15 什么？','guide/d15.html#hear-tojiro-out'],
  ['D15 什麼事？','guide/d15.html#hear-tojiro-out'],
  ['D21 行啊','guide/d21.html#share-crepe'],
  ['第二十一天行啊？','guide/d21.html#share-crepe'],
  ['D21可以啊','guide/d21.html#allow-sasakichi-touch'],
  ['D24 行啊','guide/d24-lunch.html#accept-kitanomon'],
  ['D28 独自行动','guide/d28.html#go-alone'],
  ['D29 喜歡吃蔬菜嗎？','guide/d29.html#ask-about-vegetables'],
  ['D32 我自己也讨厌','guide/d32-lunch.html#agree-about-the-president'],
  ['D32 自己也讨厌社长','guide/d32-lunch.html#agree-about-the-president'],
  ['D9 了解了斗次郎的家庭状况','collectibles/achievements.html#a892'],
  ['得知了斗次郎的家庭情况','collectibles/achievements.html#a892'],
  ['深入了解了斗次郎的家庭情况。','collectibles/achievements.html#a1791'],
  ['你说吧','guide/d17.html#listen-to-mother'],
  ['人物资料','background/characters.html'],
  ['熊手年龄','background/characters.html#kumade'],
  ['斗次郎几岁','background/characters.html#tojiro'],
  ['文治工龄','background/characters.html#bunji'],
  ['监督真名','background/characters.html#anamori'],
  ['熊手和北野门的关系','background/characters.html#neighbors'],
  ['熊手退休','background/characters.html#handover'],
]) top(query,href);
const displayRule = 'mechanics/timeline.html#percent';
const checklist = 'collectibles/timeline-completion.html';
for (const q of ['当天进度百分比','百分比进度','进度百分比','时间线百分比','时间线 百分比',
  '百分比','百分比空白','百分比不显示','百分比显示条件','百分比 进度','百分比怎么看',
  '没有百分比','看不到百分比','时间线没有百分比','时间线百分比进度','完成度显示条件',
  '没有显示百分比','没有完成度','为什么看不到百分比？','怎么显示百分比','为什么没有显示完成度',
  '完成度不显示','完成度怎么显示','日期完成度','攻略达成率','补丁安装']) top(q, displayRule);
for (const q of ['时间线100%补收','时间线 100% 补收','100%','完成度']) top(q, checklist);
assert.equal(context.search(prepared, '完成度')[1]?.entry.href, displayRule); count++;
for (const q of ['D27 93%','D27 百分比','D27 完成度','D21 97%']) {
  top(q, checklist + '#completion-' + q.split(' ')[0].toLowerCase());
}
for (const q of ['D27 卡在93%','D27还差两项']) top(q, checklist + '#completion-d27-93');
top('为什么 D27 只有 93%？', checklist + '#completion-d27');
top('D21卡在97%', checklist + '#completion-d21');
assert.deepEqual(Array.from(context.search(prepared, 'D27 93%'), x => x.entry.href),
  [checklist + '#completion-d27', checklist + '#completion-d27-93']); count++;
for (const q of ['进度','解锁条件','D14 条件','D27 百分比','D27 完成度']) {
  assert(!context.search(prepared, q).some(x => x.entry.href === displayRule), q); count++;
}
// 17/29 floors to 58%. It now has an exact answer even though there is no dedicated FAQ.
for (const q of ['D999 百分比','D27 只有59%','D18 99%','D18 差67项','D36 90%','D27 为什么看不到百分比','百分比进度xyz','D27 百分比进度','时间线怎么解锁xyz','第十八天卡在99%怎么办','请问第九十天还差一项怎么办','D17午休怎么选','第十八天午休在哪','时间线怎么解锁未知功能']) {
  assert.equal(context.search(prepared,q).length,0,q); count++;
}

for (const [q,href] of [
  ['时间线怎么解锁','mechanics/gp.html#unlock-timeline'],
  ['請問，怎麼解鎖時間軸？','mechanics/gp.html#unlock-timeline'],
  ['怎么解锁时间线','mechanics/gp.html#unlock-timeline'],
  ['请问时间线要怎么解锁呀？','mechanics/gp.html#unlock-timeline'],
  ['我的时间线为什么不显示百分比',displayRule],
  ['图库怎么打开','mechanics/gp.html#unlock-gallery'],
  ['在哪里看CG','collectibles/gallery.html'],
  ['怎么开启剧情缩短','guide/d1.html#shortening'],
  ['怎么刷GP','mechanics/gp.html#balance'],
  ['存档文件在哪里','save-check/'],
  ['怎么把存档同步到补收进度',checklist+'#completion-progress'],
  ['文治的年龄是多少','background/characters.html#bunji'],
  ['画廊在哪里购买','mechanics/gp.html#unlock-gallery'],
  ['隐藏分支检测要多少GP','mechanics/gp.html#unlock-branch-detection'],
  ['无限午休怎么开','mechanics/gp.html#unlock-unlimited-lunch'],
  ['GP不够怎么办','mechanics/gp.html#balance'],
  ['斗次郎今年几岁了？','background/characters.html#tojiro'],
  ['监督的真名叫什么','background/characters.html#anamori'],
  ['怎么回到第五天','mechanics/timeline.html#back-to-d5'],
  ['第二天午休去哪','guide/d2-lunch.html'],
  ['怎么导入游戏存档','save-check/'],
  ['怎么备份补收进度',checklist+'#completion-progress'],
  ['我Ｄ２７卡在９３％怎么补满？',checklist+'#completion-d27-93'],
]) {
  top(q,href);
}
function checkAnswer(query, day, text) {
  const hit = context.search(prepared,query)[0]?.entry;
  assert.equal(hit?.href, checklist + '#completion-d' + day,query);
  assert(hit.context.includes(text),query + ' ' + hit.context);
  count++;
}
checkAnswer('D27 只有58%',27,'17 / 29 项，还差 12 项');
checkAnswer('请问第十八天卡在98%怎么办？',18,'65 / 66 项，还差 1 项');
checkAnswer('第十八天还差一个怎么办？',18,'65 / 66 项，还差 1 项');
checkAnswer('第十四天100%为什么还没满',14,'仍可能未满 20 项');
checkAnswer('Ｄ１８ 卡在９８％',18,'65 / 66 项，还差 1 项');
checkAnswer('第18天 還差一項',18,'98%');
checkAnswer('D14 80%',14,'原版中文 80% · 12 / 15 项，还差 3 项；完整剧情 80% · 16 / 20 项，还差 4 项');
checkAnswer('D14 100%',14,'仍可能未满 20 项');
checkAnswer('D14 95%',14,'19 / 20 项');
const totals = [27,30,33,34,23,13,24,27,35,39,21,26,29,15,28,41,10,66,40,29,43,21,19,30,21,31,29,46,27,43,18,29,14,43,10];
for (const [i,total] of [...totals,20].entries()) {
  const day = i === 35 ? 14 : i + 1;
  for(let done=0;done<=total;done++){
    const ratio = Math.floor(100*done/total);
    const text = day===14 && done===15 && total===15 ? '至少 15 项' : done+' / '+total+' 项';
    checkAnswer('D'+day+' '+ratio+'%',day,text);
  }
  checkAnswer('D'+day+' 差一项',day,(total-1)+' / '+total+' 项');
}
for (const q of ['存档体检','存檔體檢','存档检测','导入存档','file1.rmmzsave']) top(q,'save-check/');
top('D18 #1800', 'collectibles/achievements.html#a1800');
for (const q of ['补收进度','导入进度','批量勾选']) top(q,checklist+'#completion-progress');
for (const q of ['狸丸拜访','狸丸 15次']) top(q,'collectibles/achievements.html#tanukimaru-visits');
for (const q of ['讨论区','攻略求助']) top(q,'discussions.html');
for (const q of ['角色徽章','怎么撤回']) top(q,'updates.html#discussion-2026-12-26');
// Traditional and mixed-script input must preserve the same ranking and URLs.
for (const [traditional, simplified] of [
  ['為什麼沒有顯示完成度？','为什么没有显示完成度'], ['Ｄ２７ 還差兩項','D27 还差两项'],
  ['當天進度百分比','当天进度百分比'], ['時間線百分比進度','时间线百分比进度'],
  ['時間线 百分比','时间线 百分比'], ['百分比進度','百分比进度'], ['時間線１００％補收','时间线100%补收'],
  ['完成度顯示條件','完成度显示条件'], ['Ｄ２７ ９３％','D27 93%'],
  ['獸勞動', '兽劳动'], ['時間線', '时间线'], ['圖庫 D7', '图库 D7'],
  ['全成就', '全成就'], ['畫廊 D7', '画廊 D7'], ['結局', '结局'],
  ['劇情縮短', '剧情缩短'], ['獸心', '兽心'], ['斗次郎', '斗次郎'], ['鬥次郎', '斗次郎'],
  ['D29 友好地扳手腕', 'D29 友好地扳手腕'], ['你說吧', '你说吧'],
  ['Ｄ１７ 時間線', 'D17 时间线'], ['不可能存在的測試詞xyz', '不可能存在的测试词xyz'],
]) {
  const hrefs = (q) => Array.from(context.search(prepared, q), x => x.entry.href);
  const expected = hrefs(simplified);
  if (!['Ｄ１７ 時間線', '不可能存在的測試詞xyz'].includes(traditional)) {
    assert(expected.length, simplified);
  }
  assert.deepEqual(hrefs(traditional), expected, traditional);
  count++;
}
for (const q of ['', '不存在的关键词xyz', 'D999', 'D17 午休']) { assert.equal(context.search(prepared,q).length,0,q);count++; }
for (const q of ['D1','D2','D10','D35']) {
  assert(context.search(prepared,q).every(x=>!x.entry.day || x.entry.day.toLowerCase()===q.toLowerCase()),q);count++;
}
for (const q of ['画廊 D7','图库 D7']) {assert(context.search(prepared,q).every(x=>x.entry.gallery),q);count++;}
for (const row of rows.filter(x => x.achievement || x.gallery || x.ending || x.titleArt)) {
  assert(context.search(prepared,row.name).slice(0,5).some(x=>x.entry.href===row.href), row.name);
  count++;
}
assert.equal(new Set(allRows.map(x=>x.href)).size,allRows.length,'duplicate targets');
assert(!JSON.stringify(allRows).match(/\/Users\/|\.csv|\.rpy|\.save|\.persistent|\.\.\/research\//),'private material');
console.log(`PASS ${count} query assertions; ${allRows.length} unique public targets; private-path scan`);
