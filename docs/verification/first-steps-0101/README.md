# 首卷初研与交锋回看

2027-01-01，男主五卷，存档 v195。Chrome 隔离新档，生辰 1937、识草、暂不拜师。通过鼠标和键盘操作实际页面，减弱动态、静音。没有写入角色进度或跳过战斗结算。

## 同一场约剑，三种走法

| 主修 | 界面操作和结果 |
| --- | --- |
| [听松剑经](blade-school.jpg) | 键盘出追风连剑，伤敌 28、受击 12。[第二合再追会力竭](blade-risk.jpg)，改辨影，受击 5。刷新继续后，[第三合仍需稳住](blade-third.jpg)。破绽反击收招，获照夜篇。[三合回看](blade-review.jpg)保留读档前两合。 |
| 长春诀 | Enter 启动自动斗法。反击、辨影、反击各破一招。胜后[回看自动出招](spring-review.jpg)，Esc 返回原按钮。 |
| 归元息 | 不约互授，连续三次守势化劲，力竭落败。[回看失手](breath-review.jpg)可见各合该如何应对。没拿到照夜篇，仍可接车行押帖。 |

三个角色都指出板底缺撑、稳住车轮、领取工钱。听松和长春角色[换下照夜篇，护体从 0 到 2](blade-guard.jpg)，随后在坊市换回照夜篇。初研花 8 石、2 草、2 月。第 4 月遇陆迟时仍看得见破敌从 6 到 9 和打坐通脉的提示。对比[听松](blade-learn.jpg)、[长春](spring-learn.jpg)、[归元](breath-learn.jpg)。该数值来自这批角色，其他资质按实际变化显示。

## 洞府和第一卷收束

另用[青嶂回放](../qingzhang-1231/replay.cjs)从创角运行至第二卷，1366×768，听松，11 场自动斗法。第 237 月[临近圆满](step75-sit.jpg)，保留北坡期限和错失代价。第 238 月[可服丹](step76-pill.jpg)，叩关提前到可选的再固本之前。第 239 月筑基，回听松接第三剑，重载回到[试剑坡](second.jpg)。此轮在最后修订首战措辞和回看去重之前完成，后续只重跑开篇三档。

## 复验

本机先启动开发服务。在能加载 Playwright 和 Chrome 的环境中，于项目根目录执行以下命令。GAME_URL 指向本地服务，OUT 可选，用于保存截图。

```powershell
node docs/verification/first-steps-0101/play.cjs blade
node docs/verification/first-steps-0101/play.cjs spring
node docs/verification/first-steps-0101/play.cjs breath
```

这些是按既定操作验证的流程。未测陌生玩家实际 30 分钟内的独立完成率、未试听或验收 Steam。没有调整公共战斗数值、自动决策、年月或存档版本。
