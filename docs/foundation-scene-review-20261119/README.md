# 雪线取髓与松间石台

基线 `3b12cb8`。使用独立端口的正式 App、Chrome 和减少动态效果设置。用项目已有的公开命令检查点建立两份起始存档，从标题页“继续游戏”进入，修改前后使用同一份起始存档。探索、赴会、逐合出招、弃权、领奖和处理材料均点击游戏界面完成。四个场面都检查了 1280×720 与 1600×900，入库保留四组原尺寸对照。

| 场面 | 修改前 | 同入口复验 |
| --- | --- | --- |
| 雪线旧门，1280×720 | [热点挡住同行人的脸，取髓动作在屏外](snow-1280-before.jpg) | [热点落到门上，观察、败退风险、成本和取髓动作同屏](snow-1280-after.jpg) |
| 霜角鹿，1600×900 | [鹿带整幅雪山底图，人物脚底被操作栏遮挡](deer-1600-before.jpg) | [鹿朝向修士，两者脚底落在雪地，右侧可换功法和御器](deer-1600-after.jpg) |
| 松间石台，1280×720 | [战中仍显示场外热点，第一招在滚动区下沿](battle-1280-before.jpg) | [本合掌势、气势、三招报价及认输后果同屏](battle-1280-after.jpg) |
| 交还余场赛签，1600×900 | [还站着未曾交手的沈砺，补给说明罗列所有档位](post-1600-before.jpg) | [修士下台，执事只列此次同领的首胜资助](post-1600-after.jpg) |

## 实际操作与续档

- 雪线从第 882 月、修行 280、灵石 856、灵草 11 起步，已走缓坡。点“雪线”查看旧门，选“雪线取髓”后第 883 月、灵石 816。长春诀的青木缚形耗草 1，霜角鹿气势 1650→1490，自身 680。刷新后仍在第 2 合，上一合伤敌 160、承伤 0、耗草 1 可以直接看到。随后凝神辨影、灵瓶回流，灵瓶该合伤敌 80、承伤 20、回复 100、耗草 1。接反击、守势、反击、辨影，第 7 合胜，剩余气势 570，修行 280→296，灵石 816→936。重新读档仍可处理寒髓晶。选择自行处理，883→885 月、灵石 936→896、灵草 8→2，重载后见“寒髓已入灵元”。
- 内比从第 911 月、听松剑经、216 修行进入“宗门邀约”，点松间石台赴会，再行礼上台。912 月，整备耗灵石 2，许砚舟气势 1080、自身 680。守势化劲后 730 / 610，破绽反击后 300 / 520，凝神辨影拿下首胜。交还余场赛签，胜负记录为胜、负、负。领取灵草，灵草 12→16、灵石 10791→11031，回执列护脉丹 1。刷新仍为第 912 月，历届最好与已领取均为 1，可以与同门道别。
- 原有具名对手衣冠、朝向、石台踏面和许砚舟想带队远行的回应均保留。霜角鹿对幼鹿的传念与战术提示分别展示。界面沿用已有领域报价和奖项。改动集中于 foundation-journey 与 sect-contest，未改共享战场、年月、奖励或存档结构。

## 立绘来源

内置 ImageGen 参照原来的 [雪山霜角鹿](../../public/art/foundation-growth/frost-antler-deer.webp) 生成[透明原稿](frost-antler-deer-source.png)。裁去左右透明留白，编码为[战场 WebP](../../public/art/foundation-growth/frost-antler-deer-field.webp)，宽 720 像素。最终提示词如下。

> Transparent background game sprite. Preserve the reference frost stag's natural grey winter coat, frost-dusted antlers, painterly realistic Chinese mountain wildlife style. Full body three-quarter side view, buck on the RIGHT of the combat scene looking toward the LEFT, head and nose distinctly pointing left, four hooves grounded on same flat plane. Lower head slightly in defensive stance. Completely isolate deer with no floor, shadow, mountains, ornaments, aura, lettering or other props. Keep antlers and hooves fully in frame.

## 范围

本次选取雪线作为筑基探索路线，实玩了一胜后弃权的赛后分支。未从新档连续修到筑基，未在本轮人工走边关、药庄、内比三场全胜、普通动画逐帧、窄屏或 Steam。全量测试和生产构建由合并批次统一执行。

定向验证共 10 个测试文件、39 项通过，涵盖雪线挑战与反馈、内比规则与场景、功法和美术接入。另通过 `npm run typecheck` 与 `git diff --cached --check`。
