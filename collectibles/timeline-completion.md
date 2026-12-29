---
title: "时间线 100% 补收"
description: "按日期核对《兽劳动》1.3.1 时间线的完成度、隐藏前置和回跳入口。"
toc: false
---

百分比栏空白时，先查[完成度显示条件](../mechanics/timeline.md#percent)。

```{=html}
<section id="completion-progress" data-catalog="../assets/save-targets.js" data-lookup="同步存档 恢复备份 只看缺项 批量勾选 批量勾选日期 继续补收 继续核对 保存进度 导入进度 导出进度 进度备份 重置进度" hidden aria-labelledby="progress-title">
<div class="cp-line cp-head"><h2 id="progress-title">补收进度</h2>
<label class="cp-goal">收集目标<select id="cp-goal"><option value="base">原版中文 · 1014 项</option><option value="full">完整剧情 · 1019 项</option></select></label>
<a id="cp-resume" hidden></a></div>
<div id="cp-metrics" class="cp-line"><span>清单已核对　<span id="cp-total" role="status"></span></span><label class="cp-check" id="cp-only-wrap" hidden><input type="checkbox" id="cp-only">只看缺项</label></div>
<progress id="cp-track" aria-label="已核对的组数"></progress>
<div id="cp-filter-status" role="status" hidden></div>
<div class="cp-line cp-menu"><button id="cp-pick" type="button">从游戏存档同步</button><button id="cp-toggle" type="button" aria-expanded="false" aria-controls="cp-bulk">批量勾选日期</button><a href="../save-check/">存档体检</a></div>
<div id="cp-warning" role="alert" hidden></div>
<div id="cp-guide">拖入 <b>file1.rmmzsave</b> 或 <b>.json</b> 备份，先预览再确认。</div>
<div id="cp-storage">进度保存在此浏览器，不上传、不改游戏存档。</div>
<input type="file" id="cp-file" accept=".rmmzsave,.json,application/json" aria-label="选择游戏存档或进度备份" hidden>
<div id="cp-transfer" hidden tabindex="-1">
<strong id="cp-kind"></strong>
<div id="cp-preview" role="status"></div>
<div id="cp-loss" hidden><strong></strong><label><input type="checkbox"> 我已核对进度，仍要替换逐项明细</label></div>
<label id="cp-exact-wrap" class="cp-check" hidden><input id="cp-exact" type="checkbox"><span id="cp-exact-caption"></span></label>
<details id="cp-changes" hidden><summary>查看勾选变化（含剧透）</summary><div id="cp-diff"></div></details>
<div class="cp-line"><button type="button" id="cp-replace" hidden>确认同步</button><button type="button" id="cp-dismiss">取消</button></div>
</div>
<div id="cp-bulk" hidden>
<div class="cp-line cp-range"><select id="cp-from" aria-label="起始日期"></select>至<select id="cp-to" aria-label="结束日期"></select><button type="button" id="cp-range">选中这段</button></div>
<div id="cp-grid" role="group" aria-label="点选单日或整周"></div>
<div class="cp-line cp-key"><span>✓ 已核对</span><span>◐ 部分核对</span><span>点周次可选整周</span></div>
<div id="cp-d14" hidden></div>
<div class="cp-line cp-actions"><button type="button" id="cp-apply" disabled="">标为已核对</button><button type="button" id="cp-deselect" disabled="">取消选择</button></div>
</div>
<div class="cp-line" id="cp-receipt" hidden><span id="cp-notice" role="status"></span><button type="button" id="cp-undo">撤销</button></div>
<details id="cp-backup"><summary>备份与恢复进度</summary>
<div>勾选备份包含勾选和 D14 设置。完整备份还包含逐项明细，可换设备恢复。两种备份都不含游戏存档。</div>
<div class="cp-line"><button type="button" id="cp-export">导出勾选 (.json)</button><button type="button" id="cp-full-export" hidden>导出完整备份 (.json)</button><button type="button" id="cp-import">恢复备份 (.json)</button><button id="cp-reset" type="button" disabled>重置进度</button></div>
<div id="cp-history" hidden><span id="cp-history-note"></span> <button type="button" id="cp-recover">预览恢复</button></div>
<div id="cp-confirm" class="cp-line" hidden><strong>清空全部日期的勾选记录？</strong><button type="button" id="cp-cancel">取消</button><button type="button" id="cp-clear">确认清空</button></div>
</details>
</section>
<div id="cp-drop" hidden>松开文件，预览存档或进度备份</div>
<section class="completion-finder" id="completion-finder" data-lookup="完成度反查 反查完成度 百分比反查 还差几项" aria-labelledby="finder-title">
<h2 id="finder-title">快速查找补收条目</h2>
<form id="completion-find-form" role="search">
<div class="finder-query"><label for="completion-find-query">日期与完成度，或角色、地点等关键词</label><input id="completion-find-query" type="search" placeholder="例如 D18 98%、D27 差两项、狸丸" autocomplete="off"></div>
<div class="finder-scope"><label for="completion-find-week">周次</label><select id="completion-find-week"><option value="">全部</option><option value="1">第 1 周</option><option value="2">第 2 周</option><option value="3">第 3 周</option><option value="4">第 4 周</option><option value="5">第 5 周</option></select><label for="completion-find-day">日期</label><select id="completion-find-day" disabled><option value="">全部日期</option></select><button type="submit">查找</button><button type="button" id="completion-find-reset">清空</button></div>
</form>
<div class="finder-shortcuts" aria-label="常用查找"><span>常查：</span><button type="button" data-find="D18 98%">D18 98%</button><button type="button" data-find="狸丸">狸丸拜访</button><button type="button" data-find="D14">D14 条件</button><button type="button" data-find="剧情缩短">剧情缩短</button></div>
<p id="completion-find-status" role="status" aria-live="polite">选周次后可细选日期，也可直接输入关键词。</p>
<ul id="completion-find-results" hidden></ul>
</section>
```

展开周次，选好日期，再打开「按入口核对」。清单按组勾选，每核对完一组就勾一次。要看游戏里的实际完成度，请回到时间线查看。

::: {#completion-days data-page-lookup="时间线100% 时间线100%补收 日期完成度全收集 怎么到100% 百分比补收 漏选项 补漏清单 100% 完成度 补收 补漏 缺漏 时间线全收集 时间线完成度"}

补收前先在设定里关闭「剧情缩短」。清单里的答案首次选中时各记 1 项，几个答案共用一项记录时只算一次。午休要读到离开该地点或返回地图，遇到成就或片尾则按条目提示，继续读到成就通知或返回标题。回到时间线后，点右上角保存。

**狸丸的 15 次午休拜访也算地点记录。** 趁狸丸还没在「狸丸的秘密」结尾离开，去下列地点把对话读完。最后一次拜访在 D30 厕所。[15 次拜访的日期与入口](achievements.md#tanukimaru-visits)

:::

<details id="completion-week-1" class="kt-read-more day-route" name="completion-week" open>
<summary>D1–D7 · 7月28日–8月3日</summary>

::: {.guide-start .day-index .completion-date-grid role="navigation" aria-label="第 1 周补收日期"}

[**D1 · 夏的开始** [7月28日（一） · 27 项]{.day-card-date}](#completion-d1)

[**D2 · 劳动** [7月29日（二） · 30 项]{.day-card-date}](#completion-d2)

[**D3 · 人类与兽人** [7月30日（三） · 33 项]{.day-card-date}](#completion-d3)

[**D4 · 雨** [7月31日（四） · 34 项]{.day-card-date}](#completion-d4)

[**D5 · 加工场** [8月1日（五） · 23 项]{.day-card-date}](#completion-d5)

[**D6 · 游戏** [8月2日（六） · 13 项]{.day-card-date}](#completion-d6)

[**D7 · 第一个休息日** [8月3日（日） · 24 项]{.day-card-date}](#completion-d7)

:::

<details id="completion-d1" class="kt-read-more day-route completion-day" name="completion-day" data-day="D1" data-lookup="夏的开始 7月28日 D1 完成度 百分比 100% 27项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D1 · 夏的开始</span> · 27 项</summary>

::: {.day-route-content}

**27 项 = 25 个答案 + 2 项成就。** 面试选「不行」后要确认失败画面，晚饭选「不勉强吃」才能在夜里收到肉干。想看到午休的「有问题吗？」，记得关闭剧情缩短。

<details id="completion-d1-checklist" class="kt-read-more">
<summary>按入口核对 27 项</summary>

**从起床开始 · 8 项** 面试有三道题，依次补「来兼职面试的／来跟兽人做爱的」「知道／不知道」「我会努力／不行／最棒了」。选「不行」后确认 Game Over「开始不了的夏天」，拿到[独自过暑假成就](achievements.md#a90){.achievement-ref}就会回到原题。开场偏好和表现设置计 0 项。[面试](../guide/d1.md#interview-arrival)

**从午休开始 · 4 项** 见面时补「认真打招呼／使出全力讲笑话」。事务所培训结束后，继续读到监督问「有问题吗？」，再补「没什么／问小鸡鸡尺寸」。[午休](../guide/d1.md#lunch)

**从下午工作开始 · 2 项** 听完工作说明，各选一次「大概明白了／已经想回去了」。[下午](../guide/d1.md#afternoon)

**从工作结束开始 · 2 项** 熊手说有东西给你时，补「是什么？／小鸡鸡？」。[收工](../guide/d1.md#work-end)

**从回家开始 · 11 项** 「我觉得能干下去／还不太清楚／欲火焚身了」，「没什么理由／想要玩乐的钱／想跟兽人亲亲热热」，晚饭「忍着吃咔咔粮／不勉强吃」，洗澡「先洗／后洗」。晚饭选「不勉强吃」后，等到熄灯，读完文治送肉干的对话，看到[肉干成就](achievements.md#a92){.achievement-ref}通知再离开。没吃咔咔粮的成就只决定是否触发这段剧情，完成度计 0 项。[回家](../guide/d1.md#home)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

<details id="completion-d2" class="kt-read-more day-route completion-day" name="completion-day" data-day="D2" data-lookup="劳动 7月29日 D2 完成度 百分比 100% 30项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D2 · 劳动</span> · 30 项</summary>

::: {.day-route-content}

**30 项** 买便当前选「不是什么都干」，路上才会出现一道三选一。自由午休的现场上层和厕所没人，进去仍各记 1 项。

<details id="completion-d2-checklist" class="kt-read-more">
<summary>按入口核对 30 项</summary>

**从上午工作开始 · 11 项** 雪之丞打招呼时补「请多关照／拉尾巴／摸裆」，选第三项后继续读到[雪之丞成就](achievements.md#a191){.achievement-ref}。午休前补「什么都干／不是什么都干／踢斗次郎的裆」，踢裆后等到[斗次郎成就](achievements.md#a192){.achievement-ref}通知再离开。选「不是什么都干」还会在路上多出一题，补「为拒绝跑腿道歉／问他生不生气／问性器尺寸」。[上午与便当题](../guide/d2.md#morning)

**从午休开始 · 15 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处、卡车前各 1 项，八处都要读完。大门前要趁狸丸在场时读完对话。值班室另补「问文治和斗次郎／摸熊手的肚子」，摸肚子后继续读到[熊手的抱抱成就](achievements.md#a193){.achievement-ref}。材料存放处另补「详细问模板木工／夸文治的身材／抱住文治」，抱住他后继续读到[文治的抱抱成就](achievements.md#a194){.achievement-ref}。这两处拿到成就后仍要读完，地点和成就分别计数。[午休地图](../guide/d2-lunch.md)

**从下午工作开始 · 2 项** 读到收工后的超市，补「在找牛肉／在找安全套」。[超市](../guide/d2.md#shopping)

**从回家开始 · 2 项** 吃牛丼后，熊手问能否负责晚饭，补「答应／拒绝」。[回家](../guide/d2.md#home)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

<details id="completion-d3" class="kt-read-more day-route completion-day" name="completion-day" data-day="D3" data-lookup="人类与兽人 7月30日 D3 完成度 百分比 100% 33项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D3 · 人类与兽人</span> · 33 项</summary>

::: {.day-route-content}

**33 项** 立柱放低和升起时各有一道题，左、右两个答案都要选过。午休去厕所不用选答案就能拿到成就，看到通知后还要继续读到离开。

<details id="completion-d3-checklist" class="kt-read-more">
<summary>按入口核对 33 项</summary>

**从起床开始 · 6 项** 「可能是／可能是勃起疼」，见笹吉时「可以／不行」，朝会问有没有做惹人讨厌的事时「做了／没做」。[起床与朝会](../guide/d3.md#wakeup)

**从上午工作开始 · 8 项** 关闭剧情缩短后，放低立柱时补「往右转／往左转」，升起时补「立柱往右转／立柱往左转」。午休前再补「想转正／不打算转正」和「有干劲／没干劲」。[上午工作](../guide/d3.md#morning)

**从午休开始 · 13 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各 1 项，记得趁狸丸还在时读完大门前的对话。上层补「详细问中暑／闻文治的味道」，选后者要继续读到[文治成就](achievements.md#a291){.achievement-ref}。值班室补「是的／不是」。进厕所看到[吓到斗次郎](achievements.md#a292){.achievement-ref}的通知后，还要继续读到地点结算。[午休地图](../guide/d3-lunch.md)

**从下午工作开始 · 2 项** 文治问要干什么，补「想帮忙／想舔鸡巴」。[下午问答](../guide/d3.md#help-bunji)

**从回家开始 · 4 项** 先补「做晚饭／什么都不做」，晚饭后去室外找熊手，再补「为什么在这儿？／可以舔鸡巴吗？」。要看到第二题，记得关闭剧情缩短。[室外找熊手](../guide/d3.md#find-kumade)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

<details id="completion-d4" class="kt-read-more day-route completion-day" name="completion-day" data-day="D4" data-lookup="雨 7月31日 D4 完成度 百分比 100% 34项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D4 · 雨</span> · 34 项</summary>

::: {.day-route-content}

**34 项** 北野门的「摸」和「舔」各有一项成就。要从上午工作开始补，直接选「从午休开始」会跳过这道三选一。要看到晚饭后跟不跟文治的选项，也得关闭剧情缩短。

<details id="completion-d4-checklist" class="kt-read-more">
<summary>按入口核对 34 项</summary>

**从起床开始 · 4 项** 「起来／不起」和「已经习惯了／会兴奋」各选两种。[起床](../guide/d4.md#wakeup)

**从上午工作开始 · 9 项** 放线时补「注意不碰／摸文治的裆」，叫人吃午饭时补「来叫午饭／来舔鸡巴」。买完便当回来，再补北野门的「摸／舔／什么都不做」。前两项都要读到成就通知，分别计入[触摸](achievements.md#a391){.achievement-ref}和[含住](achievements.md#a392){.achievement-ref}。[北野门的问答](../guide/d4.md#kitanomon)

**从午休开始 · 13 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各 1 项，七处都要读完。上层和材料存放处没人也要进，大门前则要趁狸丸还在时去。下层补「乖乖离开／和斗次郎一起睡」，选后者要读到[午睡成就](achievements.md#a393){.achievement-ref}通知。进厕所会先自动取得[吓到文治](achievements.md#a394){.achievement-ref}，再补「来大便／来看站着撒尿」，后者虽然是 0 GP，也计入完成度。[午休地图](../guide/d4-lunch.md)

**从下午工作开始 · 2 项** 读到超市问烤鲑鱼，补「行／不行」。[超市](../guide/d4.md#salmon)

**从回家开始 · 6 项** 泡澡时补「没有／有男朋友」「考虑一下／无法想象」，关闭剧情缩短后，晚饭结束时还能补「跟着文治／待在家里」。[回家](../guide/d4.md#home)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

<details id="completion-d5" class="kt-read-more day-route completion-day" name="completion-day" data-day="D5" data-lookup="加工场 8月1日 D5 完成度 百分比 100% 23项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D5 · 加工场</span> · 23 项</summary>

::: {.day-route-content}

**23 项 = 17 个答案 + 6 个午休地点。** 午休在公司，厕所和仓库没人也算地点。记得关闭剧情缩短，否则会错过做操、加工、认路、社长和买菜时的问答。

<details id="completion-d5-checklist" class="kt-read-more">
<summary>按入口核对 23 项</summary>

**从起床开始 · 2 项** 出工前做操，补「不是那样／我以为有色色的含义」。[做操](../guide/d5.md#warm-up)

**从上午工作开始 · 7 项** 「看文治的手边／看文治的胯下」，去便利店「记住路了／记住了斗次郎屁股的形状」，随后补「没事／害怕／想被侵犯」。[上午工作](../guide/d5.md#morning)

**从午休开始 · 6 项** 休息处、事务所、厕所、加工场、仓库、材料存放处各进一次，读到散场或返回地图。[公司午休地图](../guide/d5-lunch.md)

**从下午工作开始 · 6 项** 雪之丞问工作时补「工作顺利／想早点跟兽人做爱」，社长问辞职时补「还打算继续／过一阵再辞」，收工时补「要记的东西多，挺累／没有色情事件，好无聊」。[下午](../guide/d5.md#afternoon)

**从回家开始 · 2 项** 买菜问晚饭时补「用白菜做的菜／希望你们吃我」。[回家](../guide/d5.md#home)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

<details id="completion-d6" class="kt-read-more day-route completion-day" name="completion-day" data-day="D6" data-lookup="游戏 8月2日 D6 完成度 百分比 100% 13项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D6 · 游戏</span> · 13 项</summary>

::: {.day-route-content}

**13 项 = 12 个答案 + 1 项成就。** 想补午饭时关于周一安排的问答，选「从工作结束开始」。继续读到超市，还能补猫罐头那题。

<details id="completion-d6-checklist" class="kt-read-more">
<summary>按入口核对 13 项</summary>

**从起床开始 · 3 项** 补「温柔叫醒／揉胯下叫醒」，选后者首次需 8 GP，继续读到[叫醒文治的成就](achievements.md#a591){.achievement-ref}通知。[起床](../guide/d6.md#wakeup)

**从上午工作开始 · 2 项** 完整剧情中补「跟文治说话／从后面打」。[上午](../guide/d6.md#morning)

**从工作结束开始 · 4 项** 午饭补「把答案告诉文治／把假答案告诉文治」，随后超市补「不行／没什么不行」。[午饭与收工](../guide/d6.md#lunch)

**从回家开始 · 4 项** 游戏喜好「喜欢／一般」，休息日计划「没什么安排／狂打飞机」。[回家](../guide/d6.md#home)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

<details id="completion-d7" class="kt-read-more day-route completion-day" name="completion-day" data-day="D7" data-lookup="第一个休息日 8月3日 D7 完成度 百分比 100% 24项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D7 · 第一个休息日</span> · 24 项</summary>

::: {.day-route-content}

**24 项** 跟熊手到树下，先选付费的「插入高潮木」，才会出现「劝熊手也射一次／天色暗了，回去吧」。第一题的「还是算了」也要另选一次。D34 与熊手结成伴侣需要第二题选「劝熊手也射一次」后取得的 #694，只拿到第一题的 #693 还不够。

<details id="completion-d7-checklist" class="kt-read-more">
<summary>按入口核对 24 项</summary>

**从起床开始 · 2 项** 关掉剧情精简，补「睡饱了，精神得很／只有裆下精神得很」。[起床](../guide/d7.md#wakeup)

**从选项开始 · 20 项**

- **同行人 · 3 项** 「和文治一起度过」「和斗次郎一起度过」「和熊手一起度过」各选一次。
- **文治 · 4 项** 「鼓励文治／就这样默默守候／坐到文治胯下」三个答案，最后一项首次 40 GP，读到[起居室成就](achievements.md#a691){.achievement-ref}。
- **斗次郎 · 5 项** 海边补「做准备运动真自律啊／那副泳装姿，雄壮又色气」，到淋浴点再补「等他洗完澡／抢走斗次郎的泳裤」。首次抢泳裤需 40 GP，继续读到[淋浴点成就](achievements.md#a692){.achievement-ref}。
- **熊手 · 8 项** 邀约答「好啊／不了」都能去树下。第一题补「插入高潮木／还是算了」，首次插入花 16 GP。拿到[树的第一项成就](achievements.md#a693){.achievement-ref}后，再补「劝熊手也射一次／天色暗了，回去吧」。前者首次 32 GP，继续读到[熊手的成就](achievements.md#a694){.achievement-ref}。[树下分支](../guide/d7.md#kumade)

**从回家开始 · 2 项** 晚上补「喝酒／拒绝」，各读过对应答复。[回家](../guide/d7.md#home)

</details>

::: {.guide-jumps}
[返回 D1–D7 的日期卡片 ↑](#completion-week-1)
:::

:::

</details>

</details>

<details id="completion-week-2" class="kt-read-more day-route" name="completion-week">
<summary>D8–D14 · 8月4日–8月10日</summary>

::: {.guide-start .day-index .completion-date-grid role="navigation" aria-label="第 2 周补收日期"}

[**D8 · 兽人的誓言** [8月4日（一） · 27 项]{.day-card-date}](#completion-d8)

[**D9 · 誓言的代价** [8月5日（二） · 35 项]{.day-card-date}](#completion-d9)

[**D10 · 萌芽** [8月6日（三） · 39 项]{.day-card-date}](#completion-d10)

[**D11 · 对手** [8月7日（四） · 21 项]{.day-card-date}](#completion-d11)

[**D12 · 师傅、弟子与徒孙** [8月8日（五） · 26 项]{.day-card-date}](#completion-d12)

[**D13 · 獠牙** [8月9日（六） · 29 项]{.day-card-date}](#completion-d13)

[**D14 · 第二个休息日** [8月10日（日） · 15／20 项]{.day-card-date}](#completion-d14)

:::

<details id="completion-d8" class="kt-read-more day-route completion-day" name="completion-day" data-day="D8" data-lookup="兽人的誓言 8月4日 D8 完成度 百分比 100% 27项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D8 · 兽人的誓言</span> · 27 项</summary>

::: {.day-route-content}

**27 项** 选「辞职」后先拿到失败成就，再回原题选「继续干」。午休去公司厕所时，雪之丞的成就另外算一项。

<details id="completion-d8-checklist" class="kt-read-more">
<summary>按入口核对 27 项</summary>

**从起床开始 · 5 项** 问起转正的原因时补「因为工作开心／因为憧憬文治和斗次郎／因为想和兽人做爱」，念通知时补「认真读／随便读」。[起床与通知](../guide/d8.md#wakeup)

**从上午工作开始 · 6 项** 依次补「是真的／没这回事」、「大概去不了／没兴趣」、「道歉／爆发」，读到去买午饭后的答复。[上午](../guide/d8.md#morning)

**从午休开始 · 9 项** 公司里的休息处、事务所、厕所、加工场、仓库、材料存放处都要读到离开。厕所还有「等到雪之丞软下来／舔到他平静」两个选项，选后者首次需 24 GP，拿到[雪之丞成就](achievements.md#a791){.achievement-ref}后记得继续读到地点结算。[午休地图](../guide/d8-lunch.md)

**从下午工作开始 · 5 项** 进社长室前补「干了坏事／没干坏事」，社长问去留时补「继续干／辞职」。辞职后确认 Game Over「正确选择」，等拿到[辞职成就](achievements.md#a792){.achievement-ref}再重选。[社长面谈](../guide/d8.md#afternoon)

**从回家开始 · 2 项** 对下午誓言的担心补「老实说／没什么」。[回家](../guide/d8.md#home)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

<details id="completion-d9" class="kt-read-more day-route completion-day" name="completion-day" data-day="D9" data-lookup="誓言的代价 8月5日 D9 完成度 百分比 100% 35项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D9 · 誓言的代价</span> · 35 项</summary>

::: {.day-route-content}

**35 项** 自由午休有四项成就，分别在四个地点。现场下层只要听完斗次郎讲家里的事就能拿到成就。厕所的两种结尾只算一次地点记录。

<details id="completion-d9-checklist" class="kt-read-more">
<summary>按入口核对 35 项</summary>

**从起床开始 · 2 项** 北野门邀立誓，补「跟北野门发誓／拒绝」。[起床](../guide/d9.md#wakeup)

**从上午工作开始 · 8 项** 先关闭剧情缩短，在自由午休前补齐四道题。拆栏杆时补「完全懂了／不太懂」，做体力活时补「喜欢／讨厌」，选午饭地点时补「在休息室吃／在现场吃」，最后补「钱先／工具先」。[上午](../guide/d9.md#morning)

**从午休开始 · 17 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各记 1 项。趁狸丸还在时读完大门前的对话。上层补「听文治的下楼／跟文治做色色的事」，选付费项后继续读到[鹞鹰目击成就](achievements.md#a891){.achievement-ref}。下层听完斗次郎的家事，等[家庭情况成就](achievements.md#a892){.achievement-ref}。值班室补「跟北野门互相摸／离开」，前者读到[北野门成就](achievements.md#a893){.achievement-ref}。厕所补「卵生繁殖／性器形状」，后者读到[鹞鹰成就](achievements.md#a894){.achievement-ref}。这四处都要在成就通知出现后继续读到离开。[午休地图](../guide/d9-lunch.md)

**从下午工作开始 · 6 项** 拆模示范后「问工作／问屁眼」，收工后「肌肉酸／勃起疼」，北野门提醒后「大概能想象／什么意思？」。[下午与收工](../guide/d9.md#afternoon)

**从回家开始 · 2 项** 完整剧情聊完员工旅行，可补烤肉地点「桌上／厕所」。[回家](../guide/d9.md#home)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

<details id="completion-d10" class="kt-read-more day-route completion-day" name="completion-day" data-day="D10" data-lookup="萌芽 8月6日 D10 完成度 百分比 100% 39项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D10 · 萌芽</span> · 39 项</summary>

::: {.day-route-content}

**39 项** 泡澡时先选看、再选摸，才会出现最后一道题。午休去现场上层和材料存放处时，每处的两个答案都要选过，但每处的地点奖只能拿一次。

<details id="completion-d10-checklist" class="kt-read-more">
<summary>按入口核对 39 项</summary>

**从起床开始 · 2 项** 到工地补「跟北野门处好／拒绝」，用完整剧情。[起床](../guide/d10.md#wakeup)

**从上午工作开始 · 4 项** 搬运「很辛苦／还行」，随后练肌「什么都没练／有练肌」。[上午](../guide/d10.md#morning)

**从午休开始 · 18 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各 1 项，七处都要读到离开。上层补「跟斗次郎抱抱／跟斗次郎接吻」，选后者后继续读到[现场接吻](achievements.md#a991){.achievement-ref}。下层既会问看不看直播，也会问喜不喜欢游戏，分别补「看／不看」和「喜欢／一般」。厕所补「摸笹吉的肚子／拍笹吉的肚子」，材料存放处补「露出性器／拒绝」。大门前的对话要趁狸丸还在时读完。[午休地图](../guide/d10-lunch.md)

**从下午工作开始 · 8 项** 关闭剧情缩短后，墙编号那题先补齐「墙2-0左／墙3-1左／墙2-2左／墙3-2左」四个答案，再补「见过／没见过」和「知道／不知道」。[下午三题](../guide/d10.md#afternoon)

**从回家开始 · 7 项** 第一题补「看文治的胯／什么都不看也不给看」。选看才会出现第二题「摸文治的性器／拒绝」，选摸才会出现第三题「让他射／什么也不做」。第三题选前者，继续读到[浴缸成就](achievements.md#a992){.achievement-ref}。前两题已买过的选项可以免费重选。[浴缸问答](../guide/d10.md#bath-look)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

<details id="completion-d11" class="kt-read-more day-route completion-day" name="completion-day" data-day="D11" data-lookup="对手 8月7日 D11 完成度 百分比 100% 21项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D11 · 对手</span> · 21 项</summary>

::: {.day-route-content}

**21 项** 早起选「陪他跑步」后继续读，才能看到斗次郎的追问。午休有七个地点，厕所和材料存放处虽然没人，也各记 1 项。

<details id="completion-d11-checklist" class="kt-read-more">
<summary>按入口核对 21 项</summary>

**从起床开始 · 5 项** 邀约「陪他跑步／陪他自慰／拒绝」，跑步途中补「在嘲讽／没有嘲讽」。[晨跑](../guide/d11.md#running-invitation)

**从上午工作开始 · 5 项** 关掉剧情缩短，施工题补「墙2-1右／不知道／发火」，随后补「是／不是」。[上午](../guide/d11.md#morning)

**从午休开始 · 7 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各 1 项。上层要看完施工过程和文治的对话，大门前要趁狸丸还在时读完。厕所和材料存放处即使没人，也要进去读到返回地图。[午休地图](../guide/d11-lunch.md)

**从下午工作开始 · 2 项** 撑杆示范后的「太厉害了／勃起了」。[下午](../guide/d11.md#slab-demonstration)

**从回家开始 · 2 项** 熊手问烟味时补「是／不是」，读过后续答复。[烟味问答](../guide/d11.md#smoke-question)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

<details id="completion-d12" class="kt-read-more day-route completion-day" name="completion-day" data-day="D12" data-lookup="师傅、弟子与徒孙 8月8日 D12 完成度 百分比 100% 26项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D12 · 师傅、弟子与徒孙</span> · 26 项</summary>

::: {.day-route-content}

**26 项** 要看到吊料时的两道体力题、下午熊手问累不累和晚上的做饭题，先关闭剧情缩短。「累／不累」虽然接同一段剧情，两个答案却各记 1 项。

<details id="completion-d12-checklist" class="kt-read-more">
<summary>按入口核对 26 项</summary>

**从起床开始 · 2 项** 补「是工作的事？／是3P的事？」。[起床](../guide/d12.md#wakeup)

**从上午工作开始 · 6 项** 「挑檐是什么？／鸡鸡几厘米？」，吊料「还能撑／已经不行了」，休息后「能行／还不行」。[上午](../guide/d12.md#morning)

**从午休开始 · 12 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各读到收尾，空的上层和厕所也算。下层补「说服斗次郎／贬低斗次郎」，后者读到[下层成就](achievements.md#a1191){.achievement-ref}。事务所补「能和文治、斗次郎发生关系／不能和那两人发生关系」。大门趁狸丸在场读完。[午休地图](../guide/d12-lunch.md)

**从下午工作开始 · 2 项** 熊手过来帮忙后补「累／不累」。[熊手关心](../guide/d12.md#kumade-check-in)

**从回家开始 · 4 项** 做饭「自己做／让文治做」，胳膊痛「没事／疼死了」。[回家](../guide/d12.md#home)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

<details id="completion-d13" class="kt-read-more day-route completion-day" name="completion-day" data-day="D13" data-lookup="獠牙 8月9日 D13 完成度 百分比 100% 29项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D13 · 獠牙</span> · 29 项</summary>

::: {.day-route-content}

**29 项** 斗次郎的付费成就在上午，另两项成就在午休的厕所和卡车前。卡车前的两个回答分别计数，只有地点记录共用。想补收工时的中暑问答，记得关闭剧情缩短。

<details id="completion-d13-checklist" class="kt-read-more">
<summary>按入口核对 29 项</summary>

**从起床开始 · 2 项** 斗次郎问多睡懒觉行不行，补「不行／没什么不行」。[起床](../guide/d13.md#wakeup)

**从上午工作开始 · 7 项** 先补「会小心／不小心」和「不是／去碍斗次郎的事」，第二题选后者时继续读到[工作中的成就](achievements.md#a1291){.achievement-ref}，午休前再补邀约的「考虑一下／拒绝」。[上午到邀约](../guide/d13.md#morning)

**从午休开始 · 14 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处、卡车前共八处，没人的事务所和材料存放处也算。趁狸丸还在时读完大门前的对话。厕所补「让监督给看／认命跟自己的性器过」，选前者后继续读到[监督成就](achievements.md#a1292){.achievement-ref}。卡车前补「向往雪之丞／打磨雪之丞的男根」，选后者可以拿到[雪之丞成就](achievements.md#a1293){.achievement-ref}，两种回答都要读完对应的剧情。[午休地图](../guide/d13-lunch.md)

**从下午工作开始 · 4 项** 找东西的「在找板预埋件／在找色情事件」，收工时「没事／有事」。[下午](../guide/d13.md#afternoon)

**从回家开始 · 2 项** 「去找斗次郎／什么也不做等着」各走一遍。[回家](../guide/d13.md#home)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

<details id="completion-d14" class="kt-read-more day-route completion-day" name="completion-day" data-day="D14" data-lookup="第二个休息日 8月10日 D14 完成度 百分比 100% 15项 20项 语言 表现规制解除 进店 钓鱼 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D14 · 第二个休息日</span> · 15／20 项</summary>

::: {.day-route-content}

**原版简中、繁中基准 15 项，完整剧情 20 项。** 两个时间线入口就能补齐这一天，选「从选择开始」查三条同行路线，选「从回家开始」查两道晚饭问答。

### 先确认语言和补丁 {#completion-d14-language}

- **原版简中、繁中。** 选「跟文治过」后会直接回家，即使关了「剧情缩短」也看不到出行剧情。这时的 15 项来自同行人、斗次郎、熊手和回家。
- **官方「表现规制解除」补丁生效，或使用日语、英语、韩语。** 文治的出行另有 5 项，当天目标为 **20 项**。可以在标题页临时换语言，用同一存档补完。切回原版中文后，已收的项数仍会保留，达到 16 项或以上时，分母也会随之上调。如果只换回原版文件，补丁在旧档中可能仍然生效。想确认完整剧情是否收齐，请按 20 项清单逐项核对。百分比何时显示另见[补丁与存档条件](../mechanics/timeline.md#percent)。[进店条件与官方补丁安装](../guide/d14.md#d14-language)

**容易漏的是斗次郎的追问。** 选「继续钓鱼」会跳过追问。要看到这道题，先走岩礁的付费分支（首次 54 GP），拿到成就后再把两个理由分别选一遍。熊手路线可以直接从 D14 的同行菜单进入，D13 的邀约怎么答都行。

<details id="completion-d14-checklist" class="kt-read-more">
<summary>按入口核对 15 项，以及文治出行的 5 项</summary>

**从选择开始**

- **同行人 · 3 项** 「跟文治过」「跟斗次郎过」「跟熊手过」各选一次。原版中文的「跟文治过」本身也算 1 项。
- **文治 · 完整剧情多 5 项。** 跟文治出门后，路上补「喜欢文治／没有那回事」共 2 项，两种回答都能到店门口。「进店／拒绝」再记 2 项。进店首次需 **54 GP**，继续读到[进店成就](achievements.md#a1391){.achievement-ref}通知才算第 5 项。[从文治出行核对](../guide/d14.md#bunji-outing)
- **斗次郎 · 5 项** 在岩礁补「继续钓鱼／给斗次郎口」共 2 项，选后者首次需 **54 GP**。看到[岩礁成就](achievements.md#a1392){.achievement-ref}通知后还有一道追问，两个理由「因为喜欢斗次郎／因为喜欢鸡巴」都要选过。[岩礁选项](../guide/d14.md#reef-choice)
- **熊手 · 3 项** 烤肉回程到公厕时，补「回车／握住熊手」共 2 项，选后者首次需 **48 GP**，继续读到[公厕成就](achievements.md#a1393){.achievement-ref}通知再记 1 项。[熊手公厕](../guide/d14.md#kumade-restroom)

**从回家开始 · 4 项** 「剖过鱼吗」补「有／没有」，「有烦心事」补「说出来／糊弄过去」。每次都读到回答后的对话，第二轮两题都改选另一个答案就能收齐。[回家问答](../guide/d14.md#home)

</details>

::: {.guide-jumps}
[返回 D8–D14 的日期卡片 ↑](#completion-week-2)
:::

:::

</details>

</details>

<details id="completion-week-3" class="kt-read-more day-route" name="completion-week">
<summary>D15–D21 · 8月11日–8月17日</summary>

::: {.guide-start .day-index .completion-date-grid role="navigation" aria-label="第 3 周补收日期"}

[**D15 · 噩梦** [8月11日（一） · 28 项]{.day-card-date}](#completion-d15)

[**D16 · 暑假的通知** [8月12日（二） · 41 项]{.day-card-date}](#completion-d16)

[**D17 · 归处** [8月13日（三） · 10 项]{.day-card-date}](#completion-d17)

[**D18 · 选择** [8月14日（四） · 66 项]{.day-card-date}](#completion-d18)

[**D19 · 野营的灯火** [8月15日（五） · 40 项]{.day-card-date}](#completion-d19)

[**D20 · 男人之间** [8月16日（六） · 29 项]{.day-card-date}](#completion-d20)

[**D21 · 第三个休息日** [8月17日（日） · 43 项]{.day-card-date}](#completion-d21)

:::

<details id="completion-d15" class="kt-read-more day-route completion-day" name="completion-day" data-day="D15" data-lookup="噩梦 8月11日 D15 完成度 百分比 100% 28项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D15 · 噩梦</span> · 28 项</summary>

::: {.day-route-content}

**28 项** 午休的两个付费场景都要补答案和地点，场景成就本身各计 0 项。付费后还要继续读到离开，尤其在现场下层，要看完斗次郎醒来时的视角。

<details id="completion-d15-checklist" class="kt-read-more">
<summary>按入口核对 28 项</summary>

**从起床开始 · 2 项** 噩梦后的「做了个可怕的梦／没什么事」。[起床](../guide/d15.md#wakeup)

**从上午作业开始 · 4 项** 先关闭「剧情精简」，否则两道题都会跳过。聊到草食和肉食时补「知道／无所谓」，拜师时补「当笹吉的徒弟／拒绝」。拜不拜师只影响当天的对话，不影响 D18 见笹吉。[上午](../guide/d15.md#morning)

**从午休开始 · 11 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料堆放处都要读到离开，大门前的对话要趁狸丸还在时读完。下层另补「让斗次郎继续睡，悄悄离开／把斗次郎的肉棒插进屁穴里」，值班室补「为了不打扰文治而保持安静／吮吸文治的性器打扰他」。这两处各有 2 个答案，每处的两个答案共用 1 项地点记录。[午休地图](../guide/d15-lunch.md)

**从下午作业开始 · 7 项** 关闭「剧情精简」后，补混凝土「会爆炸／世界会毁灭／不知道」和链条「明白／不明白」。读到收工经过值班室，再补「没什么／在偷看」。[下午与收工](../guide/d15.md#afternoon)

**从回家开始 · 4 项** 清洁剂「找到了／没找到」，洗澡听斗次郎说有话「什么事？／做爱？」。[回家](../guide/d15.md#home)

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

<details id="completion-d16" class="kt-read-more day-route completion-day" name="completion-day" data-day="D16" data-lookup="暑假的通知 8月12日 D16 完成度 百分比 100% 41项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D16 · 暑假的通知</span> · 41 项</summary>

::: {.day-route-content}

**41 项** 午休去材料存放处，选「离开」只记答案。要同时拿到地点记录和文治的成就，选「偷偷去看」，继续读到文治离开、拿到地点奖。早上笹吉提出交换联系方式，收工时又问要不要联系他，两次怎么答都不影响 D18 见笹吉。

<details id="completion-d16-checklist" class="kt-read-more">
<summary>按入口核对 41 项</summary>

**从起床开始 · 8 项** 关闭「剧情缩短」后，起床时补「没事／做了色情的梦」「还在意／不在意了」，朝礼时问起休假消息再补「知道／不知道」。笹吉提出交换联系方式时，「交换联系方式／拒绝」也要各选一次。[起床与朝礼](../guide/d16.md#wakeup)

**从上午工作开始 · 2 项** 读到午休前问假期计划，补「先回老家／跟谁约色色的」。[假期安排](../guide/d16.md#holiday-plans)

**从午休开始 · 23 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处共七处，各 1 项。下层补「在看／没看」与「讨厌／高兴／会勃起」，值班室补「不太清楚／熊手每天晨勃／熊手偶尔梦遗」，事务所补「想跟兽人来往／不想跟兽人来往」。厕所补「含北野门／拒绝」，选前者后读到[厕所成就](achievements.md#a1591){.achievement-ref}。材料处补「偷偷去看／离开」，选前者才能拿到[文治成就](achievements.md#a1592){.achievement-ref}和地点奖。大门前的对话要趁狸丸还在时读完。[午休地图](../guide/d16-lunch.md)

**从下午工作开始 · 2 项** 先关闭「剧情缩短」。收工时笹吉会问要不要联系他，在这里补「是／否」。[收工邀约](../guide/d16.md#call-sasakichi)

**从回家开始 · 6 项** 「听见了／什么都没听见」，烧烤「一定要去／拒绝」，随后「手机就够／比起片子更爱真的」。[回家](../guide/d16.md#home)

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

<details id="completion-d17" class="kt-read-more day-route completion-day" name="completion-day" data-day="D17" data-lookup="归处 8月13日 D17 完成度 百分比 100% 10项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D17 · 归处</span> · 10 项</summary>

::: {.day-route-content}

**10 项，全是答案。** 想补母亲的四道问答，选「从归省开始」，直接选「从就寝开始」会跳过这段。最后两题虽然都写着「可以／不行」，四个答案却分别计数。母亲的四道题怎么答都不影响梦境是否出现。即使装了官方表现规制解除补丁，游戏也可能跳过整段回忆，不影响当天的完成度。

<details id="completion-d17-checklist" class="kt-read-more">
<summary>按入口核对 10 项</summary>

**从起床开始 · 2 项** 回本岛的路「知道／不知道」。[起床](../guide/d17.md#wakeup)

**从归省开始 · 8 项** 母亲的四道问题都要看过两种答复。问社宅生活时补「寂寞／不寂寞」，问怕不怕兽人时补「怕／不怕」，开土产时补「可以／不行」，听母亲说话时再补一次「可以／不行」。[归省](../guide/d17.md#homecoming)

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

<details id="completion-d18" class="kt-read-more day-route completion-day" name="completion-day" data-day="D18" data-lookup="选择 8月14日 D18 完成度 百分比 100% 66项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D18 · 选择</span> · 66 项</summary>

::: {.day-route-content}

**66 项 = 54 个答案 + 12 项成就。** 在时间线选「从选择开始」就能补齐当天的全部项目。D15 的拜师和 D16 的联系方式只影响各自当天的对白，D18 四位同行人都能选。

**最容易漏的是笹吉的两个房间和斗次郎的电话。** 要进笹吉的秘密房间，先看完任一正式片尾，再在酒店依次选「非常想做」和「喜欢偏胖兽人」，吃完寿司后就会进去。改选「不想做」则会进普通房间。走斗次郎路线时，选「打电话问文治」才能补通话里的两个回答。[笹吉分流](../guide/d18.md#sasakichi-revisit) · [斗次郎的电话](../guide/d18.md#on-the-phone)

<details id="completion-d18-checklist" class="kt-read-more">
<summary>按入口核对 66 项</summary>

**从选择开始 · 66 项**

- **同行人 · 4 项** 文治、斗次郎、熊手、笹吉各选一次。
- **文治 · 15 项** 在游戏厅补「常去／不太去」，继续读到[布偶成就](achievements.md#a1786){.achievement-ref}。再补「喜欢水母／讨厌水母」「跟文治一起采购／回去」「喜欢兽人／喜欢男人」。到家后听文治讲完往事，取得[过去与宿命](achievements.md#a1787){.achievement-ref}。最后补「喜欢文治／想和文治做爱」「帮他平复／就这样睡」，选付费的「帮他平复」后继续读到[房间成就](achievements.md#a1788){.achievement-ref}。[文治路线](../guide/d18.md#arcade)
- **斗次郎 · 13 项** 第一题补「吸叶子／打电话问文治」，选打电话还要补「说实话／含糊过去」。无论打不打电话都能拿到[兽草成就](achievements.md#a1790){.achievement-ref}。接着补「送斗次郎回家／约去酒店」「拿一根烟／拒绝」，读完公园谈心取得[家庭成就](achievements.md#a1791){.achievement-ref}。进他的房间后，先读到[房间成就](achievements.md#a1792){.achievement-ref}，再补「告诉他所做的事／什么都不说」。[斗次郎路线](../guide/d18.md#beast-grass)
- **熊手 · 18 项** 补「坐熊手的车／不坐熊手的车」「吃蔬菜／把蔬菜扔掉」，扔掉后读到[扔菜成就](achievements.md#a1794){.achievement-ref}。继续补「看着熊手他们就知道／因为感觉他们会做色色的事」「留下来比较好／卖掉比较好」「客气回去／以色色目的住下」。留宿那题怎么答都能看到萤火虫，接着听熊手讲完熊毅的事，拿到[谈心成就](achievements.md#a1795){.achievement-ref}。再补「摇醒熊手／含他的性器叫醒」及「抗拒熊手／接受熊手」，付费叫醒后继续读到[屋内成就](achievements.md#a1796){.achievement-ref}，在浴缸里接受他后继续读到[浴缸成就](achievements.md#a1797){.achievement-ref}。[熊手路线](../guide/d18.md#kumade-truck)
- **笹吉 · 16 项**　酒店的六道题共有 12 个答案，加上两个房间各一项成就和秘密房间里的两个选项，合计 16 项。笹吉的好感会影响你进入哪个房间，但本身不计入完成度。\
  **酒店问答**　前五题依次是「去／不去」「习惯了／还不习惯」「穴盛也行／穴盛不行」「回答是处／回答不是处」「非常想做／不想做」。第五题选「非常想做」才会出现第六题，两个答案「喜欢肌肉兽人」和「喜欢偏胖兽人」都要选过。\
  **普通房间**　第五题选「不想做」后，继续推进剧情，直到解锁[普通房间成就](achievements.md#a1799){.achievement-ref}。\
  **秘密房间**　取得「因果的紊乱」后，在酒店依次选「非常想做」和「喜欢偏胖兽人」即可进入秘密房间。房间里的「跟笹吉做束缚玩法」和「拒绝」都要选过。选择「跟笹吉做束缚玩法」会进入「爱之监狱」，首次解锁需要 **36 GP**。取得[秘密房间成就](achievements.md#a1800){.achievement-ref}后还要读完片尾，详见[笹吉路线](../guide/d18.md#sasakichi-revisit)。

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

<details id="completion-d19" class="kt-read-more day-route completion-day" name="completion-day" data-day="D19" data-lookup="野营的灯火 8月15日 D19 完成度 百分比 100% 40项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D19 · 野营的灯火</span> · 40 项</summary>

::: {.day-route-content}

**40 项** 两人的追加场景都需要「因果的紊乱」，文治线还需要 D19 的谈心成就，斗次郎线则需要 D19 的接吻成就。满足对应条件后，再和他去一次厕所就能看到追加场景。去厕所和就寝时分别选人，所以补熊手的帐篷场景不用重走厕所。

<details id="completion-d19-checklist" class="kt-read-more">
<summary>按入口核对 40 项</summary>

**从出发开始 · 2 项** 山路上补「已经没问题了／还需要休息」。[出发](../guide/d19.md#departure)

**从户外玩耍开始 · 2 项** 溪边「握住文治的性器／什么都不做」。[溪边](../guide/d19.md#outdoors)

**从晚餐开始 · 5 项** 文治那题补「让他负责煮饭／让他自慰」，熊手那题补「来找咖喱块／来取熊手的精液」。无论前一题怎么答，只要熊手那题选后者，读到把材料加进锅里就能拿到[咖喱成就](achievements.md#a1890){.achievement-ref}。[晚餐](../guide/d19.md#dinner)

**从厕所选择开始 · 10 项** 「和文治一起去／和斗次郎一起去／一个人去」各选一次。跟文治去时先读完[谈心](achievements.md#a1891){.achievement-ref}，拿到这项成就和「因果的紊乱」后从同一入口再走一次，读到[因果之吻](achievements.md#a1892){.achievement-ref}。跟斗次郎去时补齐「能／不能」，看完吻图后继续读到[温柔的吻](achievements.md#a1893){.achievement-ref}。拿到这项和「因果的紊乱」后再去，照常回答并读完[追加场景](achievements.md#a1894){.achievement-ref}。独自去时确认 Game Over「弱肉强食」，拿到[追逐成就](achievements.md#a1895){.achievement-ref}后再重选。[厕所选择](../guide/d19.md#restroom)

**从就寝选择开始 · 21 项**

- **同寝人 · 3 项** 「和文治睡」「和斗次郎睡」「和熊手睡」各补一次。
- **文治 · 6 项** 「没事／热／会兴奋」，再补「为明天先睡／和文治做色色的事」，付费一支读到[文治帐篷成就](achievements.md#a1896){.achievement-ref}。
- **斗次郎 · 5 项** 咬脖子「可以／不行」，下一题「被斗次郎抱着睡／和斗次郎做色色的事」，付费一支读完后半组画面再领[斗次郎帐篷成就](achievements.md#a1897){.achievement-ref}。
- **熊手 · 7 项** 先补「跟熊手睡更安全／因为想跟熊手睡」「在熊手肚子上睡／舔熊手的乳头」。选付费项后读到[熊手帐篷成就](achievements.md#a1898){.achievement-ref}，接着补「让熊手帮忙打出来／还是算了」。要补最后一题，得从时间线重走，图库回放会在这道题之前结束。[熊手帐篷](../guide/d19.md#kumade-bedtime)

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

<details id="completion-d20" class="kt-read-more day-route completion-day" name="completion-day" data-day="D20" data-lookup="男人之间 8月16日 D20 完成度 百分比 100% 29项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D20 · 男人之间</span> · 29 项</summary>

::: {.day-route-content}

**29 项** 午休的两道生育题和午休前的孩子题分别计数。想保留 D35 的前置，便当那段选「我也想要兽人的孩子」。想在 D28 收到狩猎邀约，下午选「跟大家说」后要继续读到成就通知。孩子愿望和保密选择会影响后续剧情，但对应的成就不额外增加完成度。

<details id="completion-d20-checklist" class="kt-read-more">
<summary>按入口核对 29 项</summary>

**从上午工作开始 · 4 项** 聊起露营时补「什么都没做／猛干了一晚上」，午休前补「我也想要兽人的孩子／没那么想要」。想保留孩子线的前置，最后一次选前者，听完电视新闻后的讨论，直到拿到[孩子愿望](achievements.md#a1991){.achievement-ref}。[便当段](../guide/d20.md#before-lunch)

**从午休开始 · 13 项** 公司休息处、事务所、厕所、加工场、仓库、材料存放处各 1 项。休息处补「赞成／反对」，事务所补「能移植的话想试／没有那个打算」，厕所补「为了钱／为了跟兽人处好／为了跟兽人做爱」。读完各处答复再领地点奖。[公司午休地图](../guide/d20-lunch.md)

**从下午工作开始 · 7 项** 手受伤后补「把手给他看／把性器给他看」，斑问能否保密时补「保密／跟大家说」，收工后去超市补「肉不太便宜所以在烦恼／为性器大小烦恼／每天都发情所以在烦恼」。想在 D28 收到邀约，最后一次回答斑时选「跟大家说」，继续读到[保密成就](achievements.md#a1992){.achievement-ref}通知。[下午](../guide/d20.md#afternoon)

**从回家开始 · 5 项** 浴室「洗文治和斗次郎的背／撸文治和斗次郎的性器」，付费一支读到[三人浴室成就](achievements.md#a1993){.achievement-ref}，洗完后补「说了结对的事／说了下流的话」。[回家](../guide/d20.md#home)

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

<details id="completion-d21" class="kt-read-more day-route completion-day" name="completion-day" data-day="D21" data-lookup="第三个休息日 8月17日 D21 完成度 百分比 100% 43项 97% D21卡在97% 8月17日差3% 少一张CG 夜里上山 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D21 · 第三个休息日</span> · 43 项</summary>

::: {.day-route-content}

**43 项。卡在 97% 时，先查[夜里上山](../guide/d21.md#night-mountain)。** 42／43 项会显示 97%。在时间线选「从回家开始」，洗完澡后选「选斗次郎」，继续读到山中 CG 和[成就通知](achievements.md#a2099){.achievement-ref}。如果已经拿到这项成就，再展开下方清单逐项核对。

跟斗次郎避雨时，已有「因果的紊乱」才能拿到谈人工子宫的成就，这项前置在首次看完正式片尾后取得。熊手的长椅分支则要先取得[反抗因果之人](achievements.md#a4012){.achievement-ref}，再选「强行叫醒熊手」，才会出现「违抗因果」。各日累计收集到 600 项后，打开时间线就能领取「反抗因果之人」。如果开场选了「作为读物的故事」或「作为性处理的工具」，累计 500 项就够了。

<details id="completion-d21-checklist" class="kt-read-more">
<summary>按入口核对 43 项</summary>

**从选择开始 · 39 项**

- **同行人 · 3 项** 「跟文治一起过／跟斗次郎一起过／跟熊手一起过」各选一次。
- **文治 · 11 项** 梳毛时补「抚摸文治的肚子／舔文治的奶头」，选付费项后继续读到[梳毛成就](achievements.md#a2091){.achievement-ref}。出门后补「可以／不行」「累了／没累」「去供奉兽神的神社／和文治去情人旅馆」。去神社要读到醒来后拿到[兽神祠成就](achievements.md#a2092){.achievement-ref}，去旅馆要读完浴室和床上的剧情，拿到[旅馆成就](achievements.md#a2093){.achievement-ref}时两格回放会一起解锁。[文治路线](../guide/d21.md#bunji)
- **斗次郎 · 8 项** 先补「高兴／没那么高兴」「回去／不回去」，第二题怎么答都会进洞避雨。如果已经取得「因果的紊乱」，听完关于人工子宫的对话就能拿到[男人之间的希望](achievements.md#a2088){.achievement-ref}。接下来补「就这样闭眼睡／和斗次郎做爱」，选付费项后继续读到[暴风雨成就](achievements.md#a2094){.achievement-ref}。如果通关前已经解锁暴风雨回放，取得「因果的紊乱」后也可以从图库重播，补到「看到了男人之间的希望」再回时间线保存。[斗次郎路线](../guide/d21.md#tojiro)
- **熊手 · 17 项** 酒局补「喝果汁／喝酒」「可以／不行」「坦白已经有经验／含糊过去」「如实回答／向熊手求助」「和熊手结成伴侣／不能和熊手结成伴侣」，选付费的结伴选项后，继续读到[酒宴成就](achievements.md#a2095){.achievement-ref}。如果已经解锁酒局回放，经验和求助两题可以在回放中补，头两题和最后的伴侣题要从时间线重选。长椅补「强行叫醒熊手／玩弄熊手的胯下」，选付费项后读到[长椅成就](achievements.md#a2096){.achievement-ref}。取得「反抗因果之人」后强行叫醒熊手，才会出现「违抗因果／顺其自然」。选违抗后读到[承诺救熊毅](achievements.md#a2089){.achievement-ref}。如果还没取得「反抗因果之人」，游戏会自动选「顺其自然」，读完后也算选过这个答案。[长椅分流](../guide/d21.md#wake-up-kumade)

**从回家开始 · 4 项** 洗完澡补「选文治／选斗次郎／沉默」，选斗次郎时还要读完递洗发水的对话，跟着文治出门，直到拿到[上山成就](achievements.md#a2099){.achievement-ref}。两人的好感本身各计 0 项。[回家与上山](../guide/d21.md#night-mountain)

</details>

::: {.guide-jumps}
[返回 D15–D21 的日期卡片 ↑](#completion-week-3)
:::

:::

</details>

</details>

<details id="completion-week-4" class="kt-read-more day-route" name="completion-week">
<summary>D22–D28 · 8月18日–8月24日</summary>

::: {.guide-start .day-index .completion-date-grid role="navigation" aria-label="第 4 周补收日期"}

[**D22 · 收工** [8月18日（一） · 21 项]{.day-card-date}](#completion-d22)

[**D23 · 味噌与盐** [8月19日（二） · 19 项]{.day-card-date}](#completion-d23)

[**D24 · 暴风雨前的宁静** [8月20日（三） · 30 项]{.day-card-date}](#completion-d24)

[**D25 · 台风** [8月21日（四） · 21 项]{.day-card-date}](#completion-d25)

[**D26 · 不和谐** [8月22日（五） · 31 项]{.day-card-date}](#completion-d26)

[**D27 · 寿喜烧** [8月23日（六） · 29 项]{.day-card-date}](#completion-d27)

[**D28 · 兽神祭** [8月24日（日） · 46 项]{.day-card-date}](#completion-d28)

:::

<details id="completion-d22" class="kt-read-more day-route completion-day" name="completion-day" data-day="D22" data-lookup="收工 8月18日 D22 完成度 百分比 100% 21项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D22 · 收工</span> · 21 项</summary>

::: {.day-route-content}

**21 项** 想补抽烟那题，从起床读到朝会后。收工时笹吉会问你喜不喜欢文治和斗次郎，这一题要从上午工作读过去，直接选「从回家开始」就错过了。晚饭后的「共同前行的决心」是 D35 两条孩子线共用的前置，得先看完任一正式片尾，取得「因果的紊乱」才能拿到。

<details id="completion-d22-checklist" class="kt-read-more">
<summary>按入口核对 21 项</summary>

**从起床开始 · 7 项** 早上「文治应该先上厕所／斗次郎应该先上厕所」，聊假期「玩得很开心／做了色色的事」。读到值班室吸烟，补「想稍微试试／并不想抽／鸡巴的话倒想吸」。[起床与值班室](../guide/d22.md#wakeup)

**从上午工作开始 · 4 项** 用完整剧情，文治问怎么跟斗次郎处好时补「对他好一点就行／做色色的事就行」。继续读到收工，在笹吉的问答中补「文治和斗次郎都喜欢／文治和斗次郎都讨厌」。[上午](../guide/d22.md#morning) · [收工问答](../guide/d22.md#like-or-dislike-both)

**从回家开始 · 10 项** 洗衣时补「偷走文治的内裤／偷走斗次郎的内裤／偷走熊手的内裤／什么都不做」，前三个选项分别读到[文治](achievements.md#a2191){.achievement-ref}、[斗次郎](achievements.md#a2192){.achievement-ref}、[熊手](achievements.md#a2193){.achievement-ref}的成就通知。取得「因果的紊乱」后，听完晚饭后的约定，在「困／不困」出现前就能拿到[共同前行的决心](achievements.md#a2194){.achievement-ref}。最后一题的两个答案也要各选一次。[回家](../guide/d22.md#home)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

<details id="completion-d23" class="kt-read-more day-route completion-day" name="completion-day" data-day="D23" data-lookup="味噌与盐 8月19日 D23 完成度 百分比 100% 19项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D23 · 味噌与盐</span> · 19 项</summary>

::: {.day-route-content}

**19 项** 想补客厅成就，先确认收工时的提议还在不在。还在就直接选「从回家开始」，没拿到或已撤销则要从下午重走面谈，收工时选「说色的」，继续读到晚饭后。D20 是否保密只影响面谈后的对白，全部 19 项都能在 D23 补齐。

<details id="completion-d23-checklist" class="kt-read-more">
<summary>按入口核对 19 项</summary>

**从起床开始 · 2 项** 不发工资的玩笑「可以／不行」。[起床](../guide/d23.md#wakeup)

**从上午工作开始 · 4 项** 「什么都没干／犯了大罪」，固定午休聊到台风时「仔细听听／没兴趣」。[上午](../guide/d23.md#morning)

**从下午工作开始 · 9 项** 面谈补「习惯了／还不习惯」「满意／有意见」「没关系／非常讨厌」，收工补「说工作／说公司／说色的」。最后一次选「说色的」（首次 80 GP），读到提议的成就通知，就能保留这项前置，接着看晚饭后的剧情。[收工选话题](../guide/d23.md#after-work-topic)

**从回家开始 · 4 项** 拉面口味「味噌／盐／酱油」各 1 项。只要保留当天收工时的提议，无论选哪种口味都能看到客厅剧情，读到[三人场景成就](achievements.md#a2292){.achievement-ref}再记 1 项。提议本身计 0 项。[客厅场景](../guide/d23.md#living-room-scene)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

<details id="completion-d24" class="kt-read-more day-route completion-day" name="completion-day" data-day="D24" data-lookup="暴风雨前的宁静 8月20日 D24 完成度 百分比 100% 30项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D24 · 暴风雨前的宁静</span> · 30 项</summary>

::: {.day-route-content}

**30 项** 要补烤肉便当那题，从上午工作读到午休地图出现前。午休除了七处地点，还要补和鹞鹰谈话的成就、值班室的付费成就。

<details id="completion-d24-checklist" class="kt-read-more">
<summary>按入口核对 30 项</summary>

**从起床开始 · 2 项** 熊手睡着时补「轻轻让他睡／踢醒」。[起床](../guide/d24.md#wakeup)

**从上午工作开始 · 8 项** 「在嘲他／没有嘲」「歇一会儿／没空歇」「认输／再想想」。读到便当段再补「我吃／拒绝」。[上午至便当](../guide/d24.md#morning)

**从午休开始 · 15 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处都要读完，大门前要趁狸丸还在时去。上层补「活干得好／鸡巴大」，选「鸡巴大」后听鹞鹰说出对文治的心意，拿到[鹞鹰成就](achievements.md#a2391){.achievement-ref}后还要读完台风那段对话，才算去过上层。值班室补「不行／可以」，选付费项后继续读到[值班室成就](achievements.md#a2392){.achievement-ref}。厕所补「兽人好／人类男的也行」。[午休地图](../guide/d24-lunch.md)

**从下午工作开始 · 2 项** 收工后问是不是肌肉痛时补「没事／正常肌肉痛」。[收工](../guide/d24.md#muscle-soreness)

**从回家开始 · 3 项** 停电讲完怪谈后补「先看着文治／抱住文治」，首次抱住文治需 16 GP，继续读到[雷雨夜成就](achievements.md#a2393){.achievement-ref}。[回家](../guide/d24.md#bunji-and-thunder)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

<details id="completion-d25" class="kt-read-more day-route completion-day" name="completion-day" data-day="D25" data-lookup="台风 8月21日 D25 完成度 百分比 100% 21项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D25 · 台风</span> · 21 项</summary>

::: {.day-route-content}

**21 项** 白天和夜晚分别选同行人。白天跟文治过，答完秘技题后还要等小游戏结束，才会问你玩了多少年游戏。小游戏的高分成就单独收集，在 D25 完成度里计 0 项。

<details id="completion-d25-checklist" class="kt-read-more">
<summary>按入口核对 21 项</summary>

**从白天选择开始 · 9 项** 「和文治过／和斗次郎过／和熊手过」各 1 项。跟文治过时补「想知道／拒绝」，两种回答都会进入小游戏，等游戏结束后再补「不到十年／十年以上」。跟斗次郎过时补「硬摸斗次郎的胸／老实退下」。[白天选择](../guide/d25.md#daytime)

**从夜晚选择开始 · 12 项** 「和文治在外面乘凉／和斗次郎扫浴室／和熊手闲聊」各 1 项。三条各补两种回答，分别是「能补体力的是什么／想喝文治的精液」「有营养的是什么／想喝斗次郎的精液」「补精的是什么／想喝熊手的精液」。三条付费项首次各 24 GP，分别读到[文治](achievements.md#a2491){.achievement-ref}、[斗次郎](achievements.md#a2492){.achievement-ref}、[熊手](achievements.md#a2493){.achievement-ref}的成就。[夜晚选择](../guide/d25.md#night)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

<details id="completion-d26" class="kt-read-more day-route completion-day" name="completion-day" data-day="D26" data-lookup="不和谐 8月22日 D26 完成度 百分比 100% 31项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D26 · 不和谐</span> · 31 项</summary>

::: {.day-route-content}

**31 项** 午休去现场上层，选「离开」只记答案。要拿地点奖，得选付费的「偷偷去看」并读完。晚上选「就这样离家」，确认失败、拿到成就后，再选「马上回社宅」继续到 D27。

<details id="completion-d26-checklist" class="kt-read-more">
<summary>按入口核对 31 项</summary>

**从起床开始 · 3 项** 补「毛多很帅／毛茸茸能治愈／能裸着出门」。[起床](../guide/d26.md#wakeup)

**从上午工作开始 · 4 项** 「在硬撑／没有硬撑」，便当段「因为有儿子？／因为性欲强？」。[上午至便当](../guide/d26.md#morning)

**从午休开始 · 17 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各 1 项。上层补「偷偷去看／离开」，选前者拿到[斗次郎成就](achievements.md#a2591){.achievement-ref}后，还要继续读到领取地点奖。值班室补「想／不想」和「有／没有」。厕所补「让他请客饮料／再让他给看一次」，选后者时继续读到[文治成就](achievements.md#a2592){.achievement-ref}。趁狸丸还在时读完大门前的对话，材料存放处虽然没人也要去。[午休地图](../guide/d26-lunch.md)

**从回家开始 · 7 项** 做饭时补「不烦／老实说烦」，回答文治时补「喜欢平时的文治／更喜欢斗次郎」，到社宅门外再补「马上回社宅／就这样离家」。离家后会出现血腥画面，确认失败、拿到[野兽人成就](achievements.md#a2593){.achievement-ref}后就会回到门外的原题。[社宅门外](../guide/d26.md#leave-or-return)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

<details id="completion-d27" class="kt-read-more day-route completion-day" name="completion-day" data-day="D27" data-lookup="寿喜烧 8月23日 D27 完成度 百分比 100% 29项 补收 补漏 缺漏 漏选项 93% 93％ 卡93 27/29 朝会">
<summary><span class="lookup-name">D27 · 寿喜烧</span> · 29 项</summary>

::: {.day-route-content}

**29 项** 上午的接吻和拒绝出现在不同的菜单里。想拒绝文治，起床两题都要选「什么都不说」，上午再选「还在意」。想回到正常路线并补上 D28 需要的吻，上午选「已经不在意」，再选「和文治接吻」。

### 卡在 93% 时先查 {#completion-d27-93 data-lookup="D27卡93% D27卡在93% D27还差两项 D27 93％ 27/29 寿喜烧 完成度 拒绝文治 失恋的尽头 剧情缩短 递梁底 空地点 事务所 厕所 朝会"}

**93% 对应 27／29，还差 2 项。** 前三组都有可能一次漏掉两项，先逐组核对，再看朝会时有没有漏选一个回答。

- **拒绝文治与提前片尾。** 起床两题都选「什么都不说」，上午依次选「还在意」和「拒绝文治」。拒绝本身计 1 项，确认「失恋的尽头」、看到[目击成就](achievements.md#a2694){.achievement-ref}通知后再计 1 项，接下来读完正式片尾。[拒绝线入口](../guide/d27.md#reject-bunji)
- **递梁底的两个回答。** 开启「剧情缩短」会跳过这道题，关闭后在时间线选「从上午工作开始」，补齐「叫文治／什么都不说」，每个答案计 1 项。[递梁底](../guide/d27.md#pass-beam-boards)
- **午休的两个空地点。** 事务所和厕所都要进去读完，各计 1 项，0 GP 也会登记。[事务所](../guide/d27-lunch.md#office) · [厕所](../guide/d27-lunch.md#restroom)
- **朝会的另一个回答。** 熊手劝主角照常与文治相处时，两个回答各计 1 项。选「从起床开始」并读到朝会才能补这道题，直接选「从上午工作开始」会跳过它。[熊手叮嘱](../guide/d27.md#kumade-advice)

<details id="completion-d27-checklist" class="kt-read-more">
<summary>按入口核对 29 项</summary>

**从起床开始 · 6 项** 起床补「跟文治打招呼／什么都不说」「顾着文治／什么都不说」，只有同一轮连续两次沉默，主角才会厌烦文治，上午的选项也会随之改变。继续读到朝会，熊手叮嘱时补「是／不是」，直接从上午工作进入会跳过这道题。[起床](../guide/d27.md#wakeup) · [朝会](../guide/d27.md#morning-meeting)

**从上午工作开始 · 8 项** 递梁底时补「叫文治／什么都不说」，拔钉时补「已经不在意／还在意」。接吻题每次只显示两个答案。起床时连续两次沉默，拔钉时再选「还在意」，才能选「拒绝文治」。没有厌烦文治，或在拔钉时选了「已经不在意」，就能选「和文治接吻」。两套菜单里的「什么都不做」共用一项记录。拒绝后继续确认「失恋的尽头」，拿到[目击成就](achievements.md#a2694){.achievement-ref}并读完正式片尾。想补 D28 的前置，依次选「已经不在意」和「和文治接吻」，读到约定之吻通知。除答案本身外，这些选择对后续路线的影响不另计完成度。[接吻与拒绝](../guide/d27.md#still-bothered)

**从午休开始 · 7 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各读完一次。空的事务所和厕所也记，狸丸还在时读完大门对白。[午休地图](../guide/d27-lunch.md)

**从下午工作开始 · 2 项** 要不要提前收工时补「再加把劲／乖乖听指示」。[下午](../guide/d27.md#stop-work-early)

**从回家开始 · 6 项** 「晚饭做好了／斗次郎在打飞机」，准备祭典「想帮忙／随便打发时间」，睡觉「能睡／睡不着」。如果只看过拒绝文治的片尾，先回上午改选，取消拒绝状态并正常过完这一天，才能开放午休、下午和回家三个入口。[回家](../guide/d27.md#home)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

<details id="completion-d28" class="kt-read-more day-route completion-day" name="completion-day" data-day="D28" data-lookup="兽神祭 8月24日 D28 完成度 百分比 100% 46项 狩猎邀约 供物 约定之吻 回家入口 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D28 · 兽神祭</span> · 46 项</summary>

::: {.day-route-content}

**46 项 = 40 个答案记录 + 6 项成就。** 晚上选「从选择开始」会跳过上午、祭典和摊位的问答，想补这些题需回到各自的入口。

### 先查三个前置 {#completion-d28-prerequisites}

- **祭典上斑没来邀约。** 回到 **D20「从下午工作开始」**，手受伤时怎么答都能进事务所，想省 GP 可以选「把手给他看」。等斑问能否保密时选「跟大家说」，拿到「无法保守秘密的主人公」后再进 D28「从祭典开始」。两次邀约共可补 3 个答案和 1 项成就。以后改选「保密」，斑就不再邀约，但已补的记录都会保留。[D20 保密题](../guide/d20.md#keep-the-secret)
- **文治、斗次郎都没问供物。** 先看完任一正式片尾，确认已取得「因果的紊乱」，再回 D28「从选择开始」。初到祭典时可走下方「一个人行动」的「失落的夏天」片尾。[因果的紊乱](achievements.md#a4011){.achievement-ref}
- **跟文治看完烟火就回家。** 回到 **D27「从上午工作开始」**，拔钉时依次选「已经不在意」和「和文治接吻」，读到「与文治做了约定的吻」的成就通知。如果已解锁约定之吻的图库回放，也可以重播到接吻结束，再回时间线保存。两种走法都会撤销「对文治感到厌烦」，如果已经拒绝了文治，还会一并撤销「拒绝了文治」。已收的提前片尾成就仍会保留。要补 D28 文治的普通场景和供物片尾，记得保留约定之吻，在 D27 改选「什么都不做」或「拒绝文治」都会失去它。[D27 约定之吻](../guide/d27.md#promise-kiss)

**「从回家开始」还没开放时**，在时间线选「从选择开始」，依次选「一个人行动」和「不用看」，读完当天剧情进入 D29，再回 D28 就能直接补最后两项。

<details id="completion-d28-checklist" class="kt-read-more">
<summary>按入口核对 46 项 · 包含失败和提前片尾</summary>

**从起床开始 · 12 项** 在街上和咖啡店依次补「喝茶／拒绝」「承认是兽迷／否认是兽迷」「已经做过／还没做过」「攻／受」「喜欢文治／喜欢斗次郎／喜欢熊手／其他」。第一次拒绝喝茶也会进咖啡店。选到最后一问的四种答案，各读过对应的答复。[上午五组问答](../guide/d28.md#outing)

**从祭典开始 · 8 项**

- **狩猎邀约 · 4 项** 只要还保留着 D20 选「跟大家说」取得的成就，斑就会来邀约。任一次邀约选「帮忙打猎」都能看到失败场景。确认 Game Over「人肉」，拿到[狩猎失败成就](achievements.md#a2790){.achievement-ref}后会回到第一次邀约，这时连续两次选「拒绝」。两处「帮忙打猎」共计 1 项，两次「拒绝」各 1 项，失败成就另计 1 项。这段含血腥 CG，图库回放会在确认前结束。[狩猎邀约](../guide/d28.md#hunt-invitation)
- **拍照和宴会 · 4 项** 拍照选「当纪念／当配菜」，太鼓后宴会选「感动了／裤子湿了」。太鼓演出会开放图库，这组完成度来自四个答案。[拍照](../guide/d28.md#festival-photo) · [宴会](../guide/d28.md#reaction-to-taiko)

**从摊位开始 · 2 项** 射靶前分别选「用润滑／不用润滑」，读过对应演出。[摊位问答](../guide/d28.md#shooting-stall)

**从选择开始 · 22 项**

- **同行人 · 3 项** 「跟文治一起」「跟斗次郎一起」「一个人行动」各选一次。
- **文治 · 4 项** 取得「因果的紊乱」后，供物题的「有兴趣／没兴趣」各记 1 项。要拿到后面两项成就，还得保留 D27 的约定之吻。选「没兴趣」进入普通场景，继续读到[普通祭典成就](achievements.md#a2793){.achievement-ref}通知。另一次选「有兴趣」，看到文治吃下供物后继续读到「祭夜之梦」，确认领取[供物结局成就](achievements.md#a2794){.achievement-ref}并读完片尾。[文治祭典](../guide/d28.md#bunji-route)
- **斗次郎 · 6 项** 取得「因果的紊乱」后补「去看供品／没兴趣」两项，等斗次郎睡着再补「就这样让他睡／亲斗次郎」两项。亲吻首次需 **54 GP**，两条路线只付费一次。先选「没兴趣」再亲他，继续读到[普通祭典成就](achievements.md#a2795){.achievement-ref}通知。另一次选「去看供品」，等他吃下供物后再亲他，确认「兽的食欲」，拿到[供物结局成就](achievements.md#a2796){.achievement-ref}后读完片尾。[斗次郎祭典](../guide/d28.md#tojiro-route)
- **一个人行动 · 9 项** 祠堂那题「想看／不用看」计 2 项，选「想看」才会问到祭典历史，「有兴趣／没兴趣」再计 2 项。选「有兴趣」后补「人类／兽人／思想线／兽心」4 项，任一回答都能进入「失落的夏天」。确认结局后拿到[破产成就](achievements.md#a2797){.achievement-ref}，再读完片尾，成就计 1 项。[独自行动](../guide/d28.md#alone-route)

文治和斗次郎的「吃了供品」只影响后续剧情，两项各计 0。要拿到两条供物片尾的成就，得从时间线进入剧情并确认结局，图库回放会在确认前结束。

**从回家开始 · 2 项** 祭服那题「喜欢／一般」各 1 项，选完继续读过对应的答复。第一次解锁这个时段时，要读完当天剧情并过夜。[回家问答](../guide/d28.md#festival-clothes)

</details>

::: {.guide-jumps}
[返回 D22–D28 的日期卡片 ↑](#completion-week-4)
:::

:::

</details>

</details>

<details id="completion-week-5" class="kt-read-more day-route" name="completion-week">
<summary>D29–D35 · 8月25日–8月31日</summary>

::: {.guide-start .day-index .completion-date-grid role="navigation" aria-label="第 5 周补收日期"}

[**D29 · 被传承的意志** [8月25日（一） · 27 项]{.day-card-date}](#completion-d29)

[**D30 · 雨中的兽** [8月26日（二） · 43 项]{.day-card-date}](#completion-d30)

[**D31 · 疗养** [8月27日（三） · 18 项]{.day-card-date}](#completion-d31)

[**D32 · 最后的现场** [8月28日（四） · 29 项]{.day-card-date}](#completion-d32)

[**D33 · 员工旅行** [8月29日（五） · 14 项]{.day-card-date}](#completion-d33)

[**D34 · 夏的结束** [8月30日（六） · 43 项]{.day-card-date}](#completion-d34)

[**D35 · 因果的终点** [8月31日（日） · 10 项]{.day-card-date}](#completion-d35)

:::

<details id="completion-d29" class="kt-read-more day-route completion-day" name="completion-day" data-day="D29" data-lookup="被传承的意志 8月25日 D29 完成度 百分比 100% 27项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D29 · 被传承的意志</span> · 27 项</summary>

::: {.day-route-content}

**27 项** 想补朝会上听不听斗次郎的话，要从起床开始。值班室的扳手腕和亲密分支各有一个答案、一项成就，地点奖则只能领一次。

<details id="completion-d29-checklist" class="kt-read-more">
<summary>按入口核对 27 项</summary>

**从起床开始 · 4 项** 叫醒同伴「叫醒大家／放着」，朝会后斗次郎说要听他的，补「当然／拒绝」。[起床到朝会](../guide/d29.md#wakeup)

**从上午工作开始 · 2 项** 支撑大梁的「懂／不懂」。[上午](../guide/d29.md#support-the-middle)

**从午休开始 · 11 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处各 1 项。下层、厕所和材料存放处虽然没人也要进，大门前的对话要趁狸丸还在时读完。值班室补「友好地腕力／友好地做爱」，后者首次需 64 GP。分别拿到[比腕力](achievements.md#a2891){.achievement-ref}和[亲密分支](achievements.md#a2892){.achievement-ref}的成就后，还要读到同事回来、主角离开值班室。[午休地图](../guide/d29-lunch.md)

**从下午工作开始 · 6 项** 关闭剧情缩短，铺胶合板、钉板两道「知道／不知道」各补两项。收工再补「喜欢蔬菜？／喜欢飞机杯？」。[下午至收工](../guide/d29.md#afternoon)

**从回家开始 · 4 项** 「不想被咬／想被咬」「去找斗次郎／放着不管」。[回家](../guide/d29.md#home)

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

<details id="completion-d30" class="kt-read-more day-route completion-day" name="completion-day" data-day="D30" data-lookup="雨中的兽 8月26日 D30 完成度 百分比 100% 43项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D30 · 雨中的兽</span> · 43 项</summary>

::: {.day-route-content}

**43 项** 早上和午休前各有一道毛巾题。狸丸最后一次拜访在午休的厕所，大门前另算一个地点。看雪之丞的同居片尾时，确认结局才能拿到成就。之后回到午休，正常过完这一天，就能开放下午、回家和 D31。

<details id="completion-d30-checklist" class="kt-read-more">
<summary>按入口核对 43 项</summary>

**从起床开始 · 6 项** 「要雨衣／不需要雨衣」，出门时的毛巾「收下／拒绝」，读到朝会后补「裸着干活？／做爱？」。[起床和朝会](../guide/d30.md#wakeup)

**从上午工作开始 · 4 项** 雨中「意外还行／有点后悔」，午休前换衣再补毛巾「收下／拒绝」。[上午至午休前](../guide/d30.md#morning)

**从午休开始 · 25 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料存放处、卡车前共八处，各算一次。上层、大门前和材料存放处虽然没人，也要进去读到返回地图。趁狸丸还在，去厕所读完[最后一次拜访](../guide/d30-lunch.md#tanukimaru-visit)的对话。

- **现场下层。** 补「不讨厌／乐意」和「抱着睡／勃起」。第二题选付费项，拿到[文治成就](achievements.md#a2991){.achievement-ref}后还要继续读到地点结算。
- **值班室与事务所。** 值班室补「没有特别／有不能对人说的性癖」，事务所补「有点勃起／没勃起」，两处都要读到领取地点奖。
- **卡车前。** 先补「想交配／没那回事」「可以／不行」。首次选「可以」花 80 GP，拿到[卡车成就](achievements.md#a2992){.achievement-ref}后才会出现「和雪之丞一起过／拒绝」。同居首次需 24 GP，确认「流浪之旅」后等[雪之丞伴侣成就](achievements.md#a2993){.achievement-ref}登记好，再读完片尾。无论在拥抱后选「不行」，还是在下一题答应或拒绝同居，卡车前都只算一项地点记录。想继续主线，回到午休再去卡车前，拥抱后选「不行」就能跳过同居题。想看付费场景，则先选「可以」，再拒绝同居。[卡车前](../guide/d30-lunch.md#truck)

**从下午工作开始 · 6 项** 关掉剧情缩短后，栏杆那题补「知道／不知道」，收工时补「没有／累惨了」，回程再补「憧憬自由的活法／憧憬性混乱的活法」。[下午与收工](../guide/d30.md#afternoon)

**从回家开始 · 2 项** 如果只看过卡车的提前片尾，先回到午休，正常过完这一天。回家和文治谈心时补「听他说／什么也不说」。[回家](../guide/d30.md#home)

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

<details id="completion-d31" class="kt-read-more day-route completion-day" name="completion-day" data-day="D31" data-lookup="疗养 8月27日 D31 完成度 百分比 100% 18项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D31 · 疗养</span> · 18 项</summary>

::: {.day-route-content}

**18 项** 先正常过完 D30 才能进入这一天。三位照顾者各有两个回答和一项付费成就，可以分别回补。

<details id="completion-d31-checklist" class="kt-read-more">
<summary>按入口核对 18 项</summary>

**从选择开始 · 12 项** 「让文治照顾／让斗次郎照顾／让熊手照顾」各 1 项。每人再分别补两种回答。文治「喝下文治的精液／当作什么都没听到」，斗次郎「喝下斗次郎的精液／靠自己治好感冒」，熊手「喝下熊手的精液／先沉默一会儿」。三条付费项首次各 24 GP，分别读到[文治](achievements.md#a3091){.achievement-ref}、[斗次郎](achievements.md#a3092){.achievement-ref}、[熊手](achievements.md#a3093){.achievement-ref}的通知。[照顾者](../guide/d31.md#care)

**从晚餐开始 · 6 项** 「好多了／完全不行」「有一点／完全没有」「没问题／不行」，分别读过三道题的两种答复。[晚餐](../guide/d31.md#dinner)

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

<details id="completion-d32" class="kt-read-more day-route completion-day" name="completion-day" data-day="D32" data-lookup="最后的现场 8月28日 D32 完成度 百分比 100% 29项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D32 · 最后的现场</span> · 29 项</summary>

::: {.day-route-content}

**29 项** 从社宅起床到工地朝会前共有四道问候。午休去大门前找笹吉也算一次地点记录。下午离开工地时的道别和回程聊旅行是两道题，记得分别补。

<details id="completion-d32-checklist" class="kt-read-more">
<summary>按入口核对 29 项</summary>

**从起床开始 · 8 项** 从社宅起床读到工地，把四道问候的两个答案都选过，依次是「好多了／完全没好」「不觉得／依然浑身乏力」「精神得很／还是挺难受的」「没事了／还没好」。[起床](../guide/d32.md#wakeup)

**从上午作业开始 · 2 项** 完整剧情里，斗次郎聊激光仪时补「就是在当笨蛋耍／没当笨蛋耍」。[上午](../guide/d32.md#morning)

**从午休开始 · 13 项** 现场上层、现场下层、值班室、事务所、厕所、大门前、材料堆放处各 1 项。上层补「喜欢／讨厌」，下层补「自己也讨厌社长／自己并不讨厌社长」，值班室补「有打算／听不懂你在说什么」。另外四处都只需读到地点收尾，含大门前笹吉的对白。[午休地图](../guide/d32-lunch.md)

**从下午作业开始 · 4 项** 收工「去打招呼／不打招呼」，之后旅行计划「想去散散步／想做色色的事」。[收工](../guide/d32.md#afternoon)

**从回家开始 · 2 项** 晚上补「怎么也睡不着／其实困得很」，各读完答复。[回家](../guide/d32.md#home)

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

<details id="completion-d33" class="kt-read-more day-route completion-day" name="completion-day" data-day="D33" data-lookup="员工旅行 8月29日 D33 完成度 百分比 100% 14项 温泉 晚餐 怀石料理 聊恋爱 调饮料 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D33 · 员工旅行</span> · 14 项</summary>

::: {.day-route-content}

**14 项 = 10 个答案 + 4 项成就。** 全部可在当天补齐，分别进「从温泉开始」和「从晚餐开始」。

**先查晚餐分流。** 一轮三道菜都吃，继续读到「与公司的大家聊了恋爱话题」才算 1 项。另一轮三道菜都不吃，就能补齐三个「拒绝」，接着看大家调饮料。最后的「喝／不喝」各有 1 个答案和 1 项成就。要补另一个结果，可以重走晚餐，也可以在图库重播已解锁的调饮料场景。[晚餐与调饮料](../guide/d33.md#dinner)

<details id="completion-d33-checklist" class="kt-read-more">
<summary>按入口核对 14 项</summary>

**从温泉开始 · 2 项** 泡温泉时，等雪之丞问要不要碰文治、斗次郎，把「想握文治和斗次郎的鸡巴」（首次 **16 GP**）和「还是算了」各选一次，每次都继续读到后面的对话。[温泉问答](../guide/d33.md#hot-spring-invitation)

**从晚餐开始 · 12 项**

- **三道菜 · 6 项** 「吃蝾螺／拒绝」「吃毛豆／拒绝」「吃搞不懂的东西／拒绝」分别计数，一轮全吃，另一轮全拒绝就能收齐。
- **聊恋爱 · 1 项** 三道都吃后，读完晚餐后的恋爱话题，出现[聊恋爱成就](achievements.md#a3292){.achievement-ref}通知才算。「没能吃完怀石料理」用于分流，计 0 项。
- **调饮料 · 5 项** 至少拒绝一道菜，等大家调好饮料就能取得[调饮料成就](achievements.md#a3293){.achievement-ref}（1 项）。最后一题「喝／不喝」各 1 项，继续读到成就通知，[主角喝下](achievements.md#a3294){.achievement-ref}和[斑喝下](achievements.md#a3295){.achievement-ref}又各算 1 项。解锁[调饮料回放](gallery.md#replay-d33-drink){.gallery-ref}后可以直接在回放里补另一个结果，但回放会跳过三道菜的问答。

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

<details id="completion-d34" class="kt-read-more day-route completion-day" name="completion-day" data-day="D34" data-lookup="夏的结束 8月30日 D34 完成度 百分比 100% 43项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D34 · 夏的结束</span> · 43 项</summary>

::: {.day-route-content}

**43 项 = 40 个答案 + 3 项成就。** 看熊手的温泉场景时，只有最后的伴侣确认题需要六项前置。提前集齐，第一次就能答题，事后补齐也可以在温泉回放里作答。走雪之丞路线，要先拒绝进店才能看到后巷那题。旅馆里，饭前是斑问你能否原谅狮子堂，饭后才由狮子堂亲自问，两道题的答案分别计数。

**熊手前置要回五天补。** D7、D14、D18 和 D21 用「从选择开始」进熊手分支，D19 用「从就寝选择开始」选「和熊手睡」。

- **D7 树下。** 选「插入高潮树」→「劝熊手也射」，读到[树下成就](achievements.md#a694){.achievement-ref}。
- **D14 回程公厕。** 选「握住熊手」，读到[公厕成就](achievements.md#a1393){.achievement-ref}。
- **D18 熊手家。** 熊手睡着后选「含他的性器叫醒」，读到[留宿成就](achievements.md#a1796){.achievement-ref}。
- **D19 帐篷。** 选「舔熊手的乳头」，读到[同寝成就](achievements.md#a1898){.achievement-ref}。
- **D21 酒局和长椅。** 选「和熊手结成伴侣」和「玩弄熊手的胯下」，读到[酒局](achievements.md#a2095){.achievement-ref}和[长椅](achievements.md#a2096){.achievement-ref}两项成就。

补齐六项后回到 D34，和熊手一起去泡温泉，等两人互相道谢后就会出现正式确认题。[六项前置的完整走法](../guide/d34.md#kumade-prerequisites)

<details id="completion-d34-checklist" class="kt-read-more">
<summary>按入口核对 43 项</summary>

**从选择开始 · 43 项**

- **同行人 · 5 项** 「和文治一起」「和斗次郎一起」「和熊手一起」「和雪之丞一起」「和狮子堂、布奇一起」各 1 项。
- **文治 · 5 项** 问去哪儿时补「想走远一点／想去色色的地方」，随后补「和文治结成伴侣／先想想／拒绝」。答应结成伴侣首次需 80 GP，继续读到伴侣成就通知，D35 才会按这段关系发展。三个回答各计 1 项，伴侣关系本身计 0 项。[文治](../guide/d34.md#bunji-pairing)
- **斗次郎 · 7 项** 先补「讨厌／不讨厌」「色色的事／秘密」，到河流源头再补「和斗次郎结成伴侣／先想想／拒绝」。答应结成伴侣首次需 80 GP，记得读到伴侣成就通知再离开。[斗次郎](../guide/d34.md#tojiro-pairing)
- **熊手 · 10 项** 晨浴补「想／没那回事」「讨厌了／更喜欢了」「想跟其中一人结成伴侣／跟两人都不想／想跟熊手结成伴侣」。最后一项首次需 80 GP，继续读到[温泉成就](achievements.md#a3393){.achievement-ref}。六项前置齐全后，还要在免费的确认题里补「和熊手结成伴侣／拒绝」。这道题也可以在温泉回放里补，结束后回时间线保存。回放不会解除和文治或斗次郎的伴侣关系。如果其中一人仍是你的伴侣，想看熊手结局，要回 D34 选「从选择开始」，改选「和熊手一起」并正式确认关系，再从 D35「尾声」读下去。[晨浴与正式确认](../guide/d34.md#kumade-confirmation)
- **雪之丞 · 8 项** 先补「想跟文治交往／不想跟文治交往／不太清楚」，再补「跟雪之丞进店／拒绝」。拒绝进店后才会去后巷，补齐「跟雪之丞做／拒绝」，选付费项时继续读到[后巷成就](achievements.md#a3394){.achievement-ref}。[进店与后巷](../guide/d34.md#enter-the-shop)
- **狮子堂与布奇 · 8 项** 饭前斑问起狮子堂时补「原谅／不原谅」，点菜时补「什么都行／想吃这儿的名物／想吃布奇的性器」，饭后狮子堂亲自问时再补「能原谅／不能原谅」。选「不能原谅」（首次 80 GP）后继续读到[旅馆成就](achievements.md#a3395){.achievement-ref}。D20 是否保密只影响一段解释，两种情况下都能看到饭后的选项。[旅馆分支](../guide/d34.md#shishidou-asks-about-forgiveness)

换同行人或改选伴侣可能影响 D35 的伴侣路线和孩子约定，已经拿到的完成度会保留。补尾声前，记得确认想走的伴侣路线并保存。[改选与状态撤销](../guide/d34.md#change-companion)

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

<details id="completion-d35" class="kt-read-more day-route completion-day" name="completion-day" data-day="D35" data-lookup="因果的终点 8月31日 D35 完成度 百分比 100% 10项 补收 补漏 缺漏 漏选项">
<summary><span class="lookup-name">D35 · 因果的终点</span> · 10 项</summary>

::: {.day-route-content}

**10 项 = 4 个孩子题答案 + 6 项片尾成就。** 全部从「尾声」补。车站告别、见家长插图和孩子约定本身都不另计完成度。

- **先确定 D34 的当前伴侣**　想换伴侣，在 D34 选「从选择开始」，重新选人并确认关系，继续读到成就通知。如果在温泉回放里答应熊手后还保留着另一段伴侣关系，也要这样重选。如果想补入职结局，可以改选雪之丞解除当前伴侣关系，再选「跟雪之丞进店」并读完这段。[D34 改选](../guide/d34.md#change-companion)
- **看不到孩子题**　要在见家长后重选是否要孩子，须同时持有当前伴侣（文治或斗次郎）对应的三项成就。缺少前置时，只有解锁了「隐藏分支检测功能」才会看到「检测到分支」，提示会列出全部三项，包括已取得的成就。两条路线都需要 **D20** 的「梦见与兽人孩子的未来」和 **D22** 的「共同前行的决心」。回 D20 选「从上午工作开始」，吃便当时选「我也想要兽人的孩子」，等到成就通知。取得「因果的紊乱」后，回 D22 选「从回家开始」，读完晚饭后的谈话。第三项取决于当前伴侣。走文治线时，拿到 **D19** 的谈心成就和「因果的紊乱」后，再回 D19 选「从厕所选择开始」，补[因果之吻](../guide/d19.md#bunji-causality-kiss)。走斗次郎线则要在取得「因果的紊乱」后，回 **D21** 选「从选择开始」，跟斗次郎一起过。海边选「回去」或「不回去」都会进洞，听完关于人工子宫的对话就能补到[男人之间的希望](../guide/d21.md#hope-between-men)。
- **已约好要孩子，想改走普通共同生活**　保持当前伴侣关系，补齐缺的前置，再回 D35「尾声」，见完家长选「放弃孩子」，读到约定被丢弃的通知。只改 D20 会让游戏跳过询问，原来的约定仍然有效。[改选孩子](../guide/d35.md#change-child-decision)

<details id="completion-d35-checklist" class="kt-read-more">
<summary>按入口核对 10 项</summary>

**尾声 · 10 项** 从毕业读下去，文治和斗次郎各要补一组「尝试人工子宫移植／放弃孩子」，合计四个答案。两人的移植选项首次解锁各需 120 GP，选完继续读到约定生效或取消。下列六种片尾都要走过，字幕放完后继续确认，直到看到成就通知并返回标题。首次收集请走时间线的「尾声」，图库里的片尾只能回看。

- **无伴侣。** 看完入职剧情和正式片尾即可取得[成为狮子堂建设的员工](achievements.md#a3493){.achievement-ref}。
- **熊手。** 先确认当前伴侣只有熊手。如果在温泉回放里答应熊手后还保留着另一段关系，回 D34 重选熊手同行，再确认伴侣关系。从 D35「尾声」读到两年后的拥抱，看完正式片尾即可取得[与熊手共同生活](achievements.md#a3498){.achievement-ref}。
- **文治。** 见过家长后，普通共同生活和养育孩子两条路线各走一次，分别取得[与文治共同生活](achievements.md#a3494){.achievement-ref}和[文治孩子结局](achievements.md#a3496){.achievement-ref}。
- **斗次郎。** 普通共同生活和养育孩子两条路线各走一次，分别取得[与斗次郎共同生活](achievements.md#a3495){.achievement-ref}和[斗次郎孩子结局](achievements.md#a3497){.achievement-ref}。

[六条片尾及对应确认点](../guide/d35.md#credits)

</details>

::: {.guide-jumps}
[返回 D29–D35 的日期卡片 ↑](#completion-week-5)
:::

:::

</details>

</details>

```{=html}
<link rel="stylesheet" href="../assets/completion-finder.css">
<link rel="stylesheet" href="../assets/completion-progress.css">
<script src="../assets/completion-finder.js" defer></script>
<script src="../assets/save-data.js" defer></script>
<script src="../assets/save-core.js" defer></script>
<script src="../assets/completion-progress.js" defer></script>
```
