# 五卷异兽与守灵复查

2027-01-01。按男主新档可选行动抵达战中，临时分支从同一进度另走。十一张[异兽与守灵](../../bestiary-art.md)和四张机关傀儡均有战场。剑魄同时守落剑崖与高境遗府，云鹤在两地分别牵七线、守主盘。旧场次名沿用，手动与自动仍取同一个战斗引擎的结果。

## 逐场对照

在隔离 Chromium 1280 × 720 挂载项目分卷组件，打开战中档，键盘展开招解（有此按钮时），鼠标选守势后复看。开启减少动态，静音。第二张图是操作后的局面，选守势只用来观察下一合。定标关保留星图，作为对照。点击缩略图可看原图。

| 卷与地点 | 起手 | 应招后 |
| --- | --- | --- |
| 一 · 散修勘路<br>**兕面铜卫** | [![兕面铜卫](bronze-duel.jpg)](bronze-duel.jpg) | [![兕面铜卫第二合](bronze-duel-next.jpg)](bronze-duel-next.jpg) |
| 二 · 落剑崖<br>**守匣剑魄** | [![守匣剑魄](blade-spring.jpg)](blade-spring.jpg) | [![守匣剑魄第二合](blade-spring-next.jpg)](blade-spring-next.jpg) |
| 二 · 沉井水镜<br>**人面渊魈** | [![人面渊魈](echo-well.jpg)](echo-well.jpg) | [![人面渊魈第二合](echo-well-next.jpg)](echo-well-next.jpg) |
| 二 · 试法阵<br>**守简使** | [![守简使](scroll-trial.jpg)](scroll-trial.jpg) | [![守简使第二合](scroll-trial-next.jpg)](scroll-trial-next.jpg) |
| 二 · 地缝真火<br>**吞毒炉蟾** | [![吞毒炉蟾](furnace-fire.jpg)](furnace-fire.jpg) | [![吞毒炉蟾第二合](furnace-fire-next.jpg)](furnace-fire-next.jpg) |
| 二 · 雪线西门<br>**蚀阵木魈** | [![蚀阵木魈](root-westGate.jpg)](root-westGate.jpg) | [![蚀阵木魈第二合](root-westGate-next.jpg)](root-westGate-next.jpg) |
| 二 · 云外古阵<br>**踏罡彪** | [![踏罡彪](wind-frontier.jpg)](wind-frontier.jpg) | [![踏罡彪第二合](wind-frontier-next.jpg)](wind-frontier-next.jpg) |
| 二 · 断潮闸<br>**执锚鼍将** | [![执锚鼍将](sluice-cliff.jpg)](sluice-cliff.jpg) | [![执锚鼍将第二合](sluice-cliff-next.jpg)](sluice-cliff-next.jpg) |
| 二 · 凝露双床<br>**护根木鹿** | [![护根木鹿](orchid-stag-garden.jpg)](orchid-stag-garden.jpg) | [![护根木鹿第二合](orchid-stag-garden-next.jpg)](orchid-stag-garden-next.jpg) |
| 三 · 后墙灯影<br>**窃阵云鹤** | [![窃阵云鹤](star-crane-chase.jpg)](star-crane-chase.jpg) | [![窃阵云鹤第二合](star-crane-chase-next.jpg)](star-crane-chase-next.jpg) |
| 三 · 退潮外府<br>**镇潮铜蟹** | [![镇潮铜蟹](tide-crab-shell.jpg)](tide-crab-shell.jpg) | [![镇潮铜蟹第二合](tide-crab-shell-next.jpg)](tide-crab-shell-next.jpg) |
| 三 · 退潮内府<br>**内府守枢鳞蛟** | [![内府守枢鳞蛟](pearl-dragon-forge.jpg)](pearl-dragon-forge.jpg) | [![内府守枢鳞蛟第二合](pearl-dragon-forge-next.jpg)](pearl-dragon-forge-next.jpg) |
| 三 · 回舟七火阵<br>**抱珠蜃母** | [![抱珠蜃母](pearl-ambush.jpg)](pearl-ambush.jpg) | [![抱珠蜃母第二合](pearl-ambush-next.jpg)](pearl-ambush-next.jpg) |
| 三 · 照神阵<br>**鸦面铁判** | [![鸦面铁判](hand-rescue.jpg)](hand-rescue.jpg) | [![鸦面铁判第二合](hand-rescue-next.jpg)](hand-rescue-next.jpg) |
| 三 · 第四声钟<br>**三应铜钟** | [![三应铜钟](bell-bell.jpg)](bell-bell.jpg) | [![三应铜钟第二合](bell-bell-next.jpg)](bell-bell-next.jpg) |
| 四 · 回星墟主盘<br>**守盘云鹤** | [![守盘云鹤](star-crane-lands.jpg)](star-crane-lands.jpg) | [![守盘云鹤第二合](star-crane-lands-next.jpg)](star-crane-lands-next.jpg) |
| 五 · 再从界闸前另行探墟<br>**守盘云鹤** | [![守盘云鹤](star-crane-late.jpg)](star-crane-late.jpg) | [![守盘云鹤第二合](star-crane-late-next.jpg)](star-crane-late-next.jpg) |
| 五 · 遗府内门<br>**守匣剑魄** | [![守匣剑魄](blade-late.jpg)](blade-late.jpg) | [![守匣剑魄第二合](blade-late-next.jpg)](blade-late-next.jpg) |
| 五 · 天门原演出对照<br>**定标关** | [![定标关](mark-mark.jpg)](mark-mark.jpg) | [![定标关第二合](mark-mark-next.jpg)](mark-mark-next.jpg) |

## 自动路线与边界

[回放脚本](play.ts)沿用已有三段路线。主路交锋自动选招，每段从新建角色跑起。西门从雪岭拓剑痕进入，回星墟在第四卷、第五卷分别走一遍，第五卷另从拿走主盘后启遗府。检查战中状态和序列化后重载。下表胜败数只计后三卷主路，分支在另一个状态副本操作。

| 主修 | 种子 | 结局 | 月份 | 胜 / 败 |
| --- | ---: | --- | ---: | ---: |
| 听松剑经 | 7142 | 飞升 | 9916 | 26 / 8 |
| 归元息 | 1937 | 飞升 | 9001 | 28 / 12 |
| 长春诀 | 5123 | 飞升 | 8374 | 29 / 13 |

样本使用不同种子和路线，不能据此比较流派强弱。没有逐场试听、覆盖所有支线排列、全程手动通关或验收 Steam 客户端。
