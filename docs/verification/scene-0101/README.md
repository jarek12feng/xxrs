# 首卷场景与人物动作试玩

2027-01-01，Windows 本地开发版，Playwright 驱动独立 Chrome 上下文。男主周云岫，识草，种子 1937。每条路线从「新的旅程」开始，通过画面按钮推进，未注入存档或改写角色。截图为实际界面。

### 键鼠操作

启动本地开发服务后，将 GAME_URL 指向服务地址，OUT 指向临时截图目录。在可解析 Playwright 的 Node 环境执行

```powershell
node docs/verification/first-steps-0101/play.cjs blade --scene
node docs/verification/first-steps-0101/play.cjs spring --scene
node docs/verification/first-steps-0101/play.cjs breath --scene
node docs/verification/qingzhang-1231/replay.cjs
```

- 1280 × 720。先在演法台翻看功法，按 Esc 回到原书，再选主修。选中裴逐风，确认焦点落到「接他三剑」，向下选约定，Esc 回到人物。
- 听松剑经在选书前开启正常动态。追风连剑后敌方气势 56 → 28，自己 36 → 24，第二合辨影后读档，第三合反击。读档不重播冲刺。长春诀用自动斗法，归元息连续守势验证落败和回看，两条使用减少动态。
- 在洞府点案上功法，核对初研代价，Esc 合卷，年月和资源不变。键盘再次翻卷并确认，初研后读档对照反馈，再从书卷确认打坐。首息撞上陆迟家书，保留事件与修为所得。
- 1366 × 768。长线使用青嶂记录中的操作顺序，途中加截擂台、青嶂、洞府、小周天、石傀与接剑画面。第 238 月从丹瓶定位服丹并退回，第 239 月筑基，首飞回听松，进第二卷试剑坡后刷新继续。

### 实机画面

| 阶段 | 画面 |
| --- | --- |
| 翻阅功法 | [试剑](blade-preview.jpg) · [长春诀](blade-preview-spring.jpg) · [归元息](blade-preview-breath.jpg) |
| 交锋 | [追风连剑](blade-strike-motion.jpg) · [凝神辨影](blade-discern-motion.jpg) · [巩砚接肩](step9-auto.jpg) |
| 押车与归山 | [青嶂](blade-cart.jpg) · [案上初研](blade-learn-price.jpg) · [打坐](step19-sit.jpg) |
| 后续 | [守台石傀](step58-auto.jpg) · [叩关前夜](step76-pill.jpg) · [首飞](flight.jpg) · [接第三剑](caught.jpg) · [跨卷续档](second.jpg) |

### 范围

只验首卷所走路线、接入第二卷和键鼠焦点。没有做全场景、全分辨率或真实玩家盲测。未改声音，浏览器静音试玩，没有实际试听。
