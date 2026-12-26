# 男主支线、人物年表与现场操作复查

2026-12-26，在 main 工作区接续[上一轮支线检查](../side-dialogue-1226/README.md)。下列截图来自独立浏览器存档，部分临界月份和关系由测试构造。

## 按玩家经历复查

| 场景 | 玩家能看到的变化 |
| --- | --- |
| 炼气返乡 | 大字号进入[山门药坪](medicine-heading.jpg)，地名和路口已避开两人的脸。收起现场操作，点药囊写信。82 岁时[收信人是阿禾的外孙](new-family-address.jpg)。 |
| 筑基再访 | 筑基四十年后，[阿荇接手验看蟒蜕](new-apprentice.jpg)。回到[听松擂台](old-arena-qi.jpg)可查旧对手的留影。 |
| 月潭、商会与考校 | [月潭试招](extra-pool-mended-4-won-preview.jpg)按 Esc 先退预览，焦点回到原操作。另点验[拍卖主持](auction-host.jpg)、[阮芷考校](exam-ruan.jpg)。 |
| 古渡故人 | 在人物簿比较叶问苓[界前](extra-age-ferry-yebefore-companions.jpg)与[当月](extra-age-ferry-yeend-companions.jpg)、顾沧遥[界前](extra-age-ferry-gubefore-companions.jpg)与[当月](extra-age-ferry-guend-companions.jpg)，各依自己的近讯期限更新。 |
| 元婴赴会与旧信 | 苏婉宁四种关系分别走近讯期限前一月、当月和后一月，共 12 组。对照结契时[界前](age-court-married-0.jpg)和[当月](age-court-married-1.jpg)。失去近讯后席上不再出现本人，[旧信仍可翻阅](age-court-married-1-letters.jpg)，按 Esc 回到原入口。 |

## 试剑坡

[原画面](old-roster-xu40-1280.jpg)中，守门弟子固定高度，男主随场景缩放。两人现在沿用同一缩放规则和地面基准。按立绘非透明部分测算屏幕像素，保留发髻、衣饰与姿态差异。

| 窗口 | 原男主 / 守门弟子 | 现男主 / 守门弟子 | 脚底高度差 |
| --- | --- | --- | --- |
| [1280×720](slope-roster-xu40-1280.jpg) | 201 / 261 | 233 / 237 | 3 |
| [1600×900](slope-roster-xu40-1600.jpg) | 262 / 261 | 291 / 296 | 3 |
| [1920×1080](slope-roster-xu40-1920.jpg) | 324 / 261 | 323 / 328 | 3 |

另测[季衡在场](slope-188-1280.jpg)。两条路线均从行前居进入，点试剑石，出招后回崖边，选缓缓托剑并快进至御剑演出。

## 证据范围

- [存档检查结果](archive-results.json)覆盖仓库文档中的 235 份男主存档，年龄 16 至 817 岁，炼气、筑基、金丹、元婴各 5、27、31、172 份。检查人物簿、在场名单与对白、往来信件等 2874 项输出，未检出程序占位字样或读取时改写存档。输出有重复，不能按独立剧情计数。
- 规则与面板测试见 `tests/early-roster.test.ts`、`tests/foundation-dialogue-boundaries.test.ts`、`tests/people-age-crossings.test.ts` 和 `tests/late-contact-boundaries.test.ts`。另用固定命令序列从开局回放至飞升结局，650 步，第 2373 月结束。
- 回放只代表一条完整路线。实际界面抽查通过 Chrome 操作完成，未穷举每个人、每个月和每种关系的所有排列，也未验收 Steam 客户端。
