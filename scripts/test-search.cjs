// Run after `quarto render`: exercises the same functions used by the browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/guide-lookup.js'), 'utf8');
const context = { OpenCC: require("../assets/vendor/opencc-js/t2cn.js") };
vm.createContext(context);
vm.runInContext(source.slice(source.indexOf('const foldSearchScript ='), source.indexOf('async function updateResults()')) + '\nthis.search=(rows,q)=>findMatches(prepareIndex(rows),normalize(q));', context);
const rows = JSON.parse(fs.readFileSync(process.env.GUIDE_SEARCH_INDEX || path.join(root, '_site/guide-search.json')));
let count = 0;
function top(query, href) {
  assert.equal(context.search(rows, query)[0]?.entry.href, href, query); count++;
}
for (let day = 1; day <= 35; day++) {
  for (const query of [`D${day}`, `d${String(day).padStart(2,'0')}`, `第${day}天`]) top(query, `guide/d${day}.html`);
}
for (const [query,href] of [
  ['GP','mechanics/gp.html'],['gp','mechanics/gp.html'],['ＧＰ','mechanics/gp.html'],
  ['午休','guide/lunch-calendar.html'],['自由午休','guide/lunch-calendar.html'],
  ['文治','guide/d18.html#with-bunji'],['斗次郎','guide/d18.html#with-tojiro'],['熊手','guide/d18.html#with-kumade'],['笹吉','guide/d18.html#with-sasakichi'],
  ['CG','collectibles/gallery.html'],['画廊','collectibles/gallery.html'],['图库','collectibles/gallery.html'],
  ['全成就','collectibles/achievements.html'],['成就','collectibles/achievements.html'],
  ['结局','guide/endings.html'],['时间线','mechanics/timeline.html'],['精翻','/#guide-version'],
  ['D2 午休','guide/d2-lunch.html'],['D02午休','guide/d2-lunch.html'],['第2天 午休','guide/d2-lunch.html'],
  ['Ｄ１７','guide/d17.html'],
  ['友好地腕力','guide/d29-lunch.html#arm-wrestle-tojiro'],
  ['友好地扳手腕','guide/d29-lunch.html#arm-wrestle-tojiro'],
  ['D29 友好地腕力','guide/d29-lunch.html#arm-wrestle-tojiro'],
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
assert.equal(context.search(rows, '完成度')[1]?.entry.href, displayRule); count++;
for (const q of ['D27 93%','D27 百分比','D27 完成度','D21 97%']) {
  top(q, checklist + '#completion-' + q.split(' ')[0].toLowerCase());
}
for (const q of ['D27 卡在93%','D27还差两项']) top(q, checklist + '#completion-d27-93');
top('为什么 D27 只有 93%？', checklist + '#completion-d27');
top('D21卡在97%', checklist + '#completion-d21');
assert.deepEqual(Array.from(context.search(rows, 'D27 93%'), x => x.entry.href),
  [checklist + '#completion-d27', checklist + '#completion-d27-93']); count++;
for (const q of ['进度','解锁条件','D14 条件','D27 百分比','D27 完成度']) {
  assert(!context.search(rows, q).some(x => x.entry.href === displayRule), q); count++;
}
for (const q of ['D999 百分比','D27 只有58%','D27 为什么看不到百分比','百分比进度xyz','D27 百分比进度','时间线怎么解锁']) {
  assert.equal(context.search(rows,q).length,0,q); count++;
}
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
  const hrefs = (q) => Array.from(context.search(rows, q), x => x.entry.href);
  const expected = hrefs(simplified);
  if (!['Ｄ１７ 時間線', '不可能存在的測試詞xyz'].includes(traditional)) {
    assert(expected.length, simplified);
  }
  assert.deepEqual(hrefs(traditional), expected, traditional);
  count++;
}
for (const q of ['', '不存在的关键词xyz', 'D999', 'D17 午休']) { assert.equal(context.search(rows,q).length,0,q);count++; }
for (const q of ['D1','D2','D10','D35']) {
  assert(context.search(rows,q).every(x=>!x.entry.day || x.entry.day.toLowerCase()===q.toLowerCase()),q);count++;
}
for (const q of ['画廊 D7','图库 D7']) {assert(context.search(rows,q).every(x=>x.entry.gallery),q);count++;}
for (const row of rows.filter(x => x.achievement || x.gallery || x.ending || x.titleArt)) {
  assert(context.search(rows,row.name).slice(0,5).some(x=>x.entry.href===row.href), row.name);
  count++;
}
assert.equal(new Set(rows.map(x=>x.href)).size,rows.length,'duplicate targets');
assert(!JSON.stringify(rows).match(/\/Users\/|\.csv|\.rpy|\.save|\.persistent|\.\.\/research\//),'private material');
console.log(`PASS ${count} query assertions; ${rows.length} unique public targets; private-path scan`);
