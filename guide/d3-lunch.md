---
title: "D3 午休"
subtitle: "7月30日（三） · 人类与兽人"
description: "《兽劳动》D3（7月30日）自由午休攻略：查找现场上层、值班室、厕所、大门前的选择、前置与回跳入口。"
hide-description: true
pagetitle: "D3 午休地点与选项攻略"
open-graph:
  title: "D3 午休地点与选项攻略 – 兽劳动"
twitter-card:
  title: "D3 午休地点与选项攻略 – 兽劳动"
---

::: {.day-pager aria-label="页首切换午休" role="navigation" data-page-lookup="从午休开始"}
[← D2](d2-lunch.md){.day-previous aria-label="上一个午休 D2"} [<span class="bi bi-calendar3" aria-hidden="true"></span> 午休日历](lunch-calendar.md){.day-directory} [D4 →](d4-lunch.md){.day-next aria-label="下一个午休 D4"}
:::

::: {.guide-jumps aria-label="午休导航" role="navigation"}
[返回 D3 日期页](d3.md#lunch) [选完怎么补](#revisit) [GP 的加减规则](../mechanics/gp.md#balance)
:::

```{=html}
<nav class="lunch-places" aria-label="有选项、成就或前置的地点">
  <a href="#site-upper">
    <strong>现场上层</strong>
    <span>中央偏上 · 文治 · 2 项</span>
    <small>闻气味 −16 GP · 成就</small>
  </a>
  <a href="#guardroom">
    <strong>值班室</strong>
    <span>左下 · 笹吉 · 2 项</span>
    <small>两项免费，GP 不同</small>
  </a>
  <a href="#restroom">
    <strong>厕所</strong>
    <span>左下偏中 · 斗次郎</span>
    <small>自动成就 · 地点奖 +8 GP</small>
  </a>
  <a href="#gate">
    <strong>大门前</strong>
    <span>最右侧 · 狸丸</span>
    <small>在场时可补番外前置 · +8 GP</small>
  </a>
</nav>
```

时间线选「从午休开始」。现场上层和值班室各有 **+8 GP** 的地点奖，读完对话才会发放，和选项的 GP 分开算。

## [现场上层]{.lookup-name} {#site-upper data-lookup="工地上层 文治 中央偏上"}

中央偏上 · 文治 · 地点奖 **+8 GP**

::: {.choice-list data-place="现场上层"}
::: {#heatstroke .choice-row data-lookup="详细询问关于中暑的事 文治"}
[详细问中暑]{.lookup-name} [+4 GP]{.gp-in}

听文治讲中暑的征兆和应对。
:::

::: {#smell-bunji .choice-row data-lookup="闻闻文治身上的味道 闻了闻文治身上的味道 闻了文治的气味 #291"}
[闻文治的味道]{.lookup-name} [−16 GP]{.gp-out}

靠近文治后会拿到成就「[闻了文治的气味](../collectibles/achievements.md#a291){.achievement-ref}」。按标价解锁要先付 16 GP，还没领过的 8 GP 地点奖要等对话结束才会到账。
:::
:::

## [值班室]{.lookup-name} {#guardroom data-lookup="工棚 笹吉 左下"}

左下 · 笹吉 · 地点奖 **+8 GP**

### 啊，还是喜欢叔叔这种胖的？ {#sakichi-question}

::: {.choice-list data-place="值班室"}
::: {#like-sakichi .choice-row data-lookup="笹吉 肚子"}
[是的]{.lookup-name} [+6 GP]{.gp-in}

笹吉让主角摸了摸他的肚子。
:::

::: {#other-taste .choice-row data-lookup="那倒不是 笹吉 肚子"}
[不是]{.lookup-name} [+4 GP]{.gp-in}

主角说更喜欢肌肉，笹吉接受了这个回答，接着两人聊起其他兽人。
:::
:::

## [厕所]{.lookup-name} {#restroom data-lookup="左下偏中 斗次郎 在厕所里吓到了斗次郎 在厕所里吓了斗次郎一跳 #292"}

左下偏中 · 斗次郎 · 地点奖 **+8 GP**

::: {.event-record}
主角在厕所里吓到了斗次郎，对话中会自动获得成就「[在厕所里吓到了斗次郎](../collectibles/achievements.md#a292){.achievement-ref}」，读完对话再领地点奖。
:::

## [大门前]{.lookup-name} {#gate data-lookup="最右侧 狸丸 狸丸的秘密 #256 前置"}

最右侧 · 狸丸

::: {.event-record}
狸丸在场时，主角会问他是不是岛上的兽人。第一次读完这段对话可得 **+8 GP**，并登记「狸丸的秘密」所需的 D3 拜访记录。

如果狸丸已经离开，进去后就会回到午休地图，得 0 GP，也补不了这次拜访。[番外入口的显示条件](../mechanics/timeline.md#percent)
:::

<details class="kt-read-more">
<summary>其他三处 · 现场下层、事务所各 +8 GP，材料存放处记完成度</summary>

::: {.choice-list}
::: {#site-lower .choice-row data-lookup="工地下层 熊手 偏右下"}
[现场下层]{.lookup-name} [+8 GP]{.gp-in}

偏右下 · 熊手在看施工开口的收边，也聊到旧友。
:::

::: {#office .choice-row data-lookup="办公室 监督 防暑糖 左侧"}
[事务所]{.lookup-name} [+8 GP]{.gp-in}

左侧靠边 · 监督介绍防暑糖，也聊现场监督的工作。
:::

::: {#materials .choice-row data-lookup="材料堆放处 空地点 右下"}
[材料存放处]{.lookup-name}

右下 · 这里没人，登记地点完成度后回到地图，得 0 GP。
:::
:::

</details>

## 选完后怎么补 {#revisit}

- 平常午休时，去没人的地方会回到地图，和人聊完则会直接开始下午的工作。想再逛别处，在时间线选[「从午休开始」](../mechanics/timeline.md#back-to-d3)。
- 解锁[「无限午休功能」](../mechanics/gp.md#features)后，聊完还能回地图继续逛，想结束午休就点右侧箭头。再去找文治或笹吉补选时，没领过的选项奖仍能领，领过的地点奖不会重发。

::: {.day-pager .day-pager-footer aria-label="页尾切换午休" role="navigation"}
[← D2](d2-lunch.md){.day-previous aria-label="上一个午休 D2"} [<span class="bi bi-calendar3" aria-hidden="true"></span> 午休日历](lunch-calendar.md){.day-directory} [D4 →](d4-lunch.md){.day-next aria-label="下一个午休 D4"}
:::
