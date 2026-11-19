# 凝婴、出关礼庭与首次护渡实拍复核

基线 `3b12cb8`。使用本机 Chrome 的完整游戏首页、存档导入与场景按钮，1280×720、1600×900。基线复现和改后复验均使用隔离端口；单次游玩内行功、接雷、选择礼仪、调换护持、引舟均点击界面。没有修改突破、药耗、战力、礼仪费用、护渡时间或存档格式。

| 现场与入口 | 实拍发现与改后结果 | 关键截图 |
| --- | --- | --- |
| 古渡静室 → 灵地与护持 → 服丹 → 三段行功 → 三重天劫 | 静室继续使用现有盘膝金丹、阵纹与空丹瓶。进入行功后收去重复的雷前补草说明。连续从此处渡完末雷，旧静室操作层原先遮住全部突破所得且拦截鼠标；现可直接阅读、点击收起并从雷台石面出关。 | [原画面](before-growth-1280.jpg) / [修后](after-growth-1280.jpg) |
| 正式天劫 → 散功退劫 | 未出招时原回执读取上次试雷胜利，误称雷关已过。改取本次命令实际经过，当前伤势与丹药耗用清楚可见。 | [原回执](before-withdraw-1280.jpg) / [修后](after-withdraw-1280.jpg) |
| 出关 → 庭前礼案 → 正式观礼 | 原礼案是方块和悬在案沿的书函。改用青瓷茶盏与封函同置木案，礼案热点随案位移动，使者站在平地、面向主角。庭前显示已应下或谢绝的职责及实有伤势。两位使者按实际出席名单出现，可走近交谈、回礼。 | [原现场](before-formal-1600.jpg) / [修后](after-formal-1600.jpg) |
| 礼庭 → 赴古渡潮隙 → 舟队 | 原候渡舟在石路，彼岸石坪悬在水上，暂缓大典后舟边还占着任职与礼仪按钮。替换为一体绘制的双岸底图，船身与水面、元婴站位与近岸、登陆点与石坪对齐。礼庭与海上各显示当地的行动；先暂缓者仍可回庭补礼。 | [原现场](before-boat-1600.jpg) / [修后](after-boat-1600.jpg) |
| 主潮 → 中段回水湾 → 侧岸 → 靠岸 | 集中护持、移护侧岸与收功分别使用实际护势或站姿。靠岸后测绘队员才立杆展图，船队留在彼岸。操作面板保留实有舟位、费用和禁用原因。 | [靠岸后重载](after-landed-1280.jpg) |

## 时间与实得

- 雾海行者使用既有 `docs/promotion-save-play-20261116/nascent-ready.json`。3780 月，金丹圆满 1200/1200、伤势 0、化婴丹 1。从“灵地与护持”服丹，准备 12 月；循脉导出、锚定识海、身神合一各 6 月，3810 月迎劫，丹药 0。起始气势 13400/13400，第一重雷势 28000。逐合根据可见削雷、承伤与回气选招。三重结束仍为 3810 月，无伤。结婴摘要显示下场交锋气势 12000 → 120000、基础伤害 6700 → 70000、基础减伤 3800 → 41000、寿限 500 → 1000 年。渡劫台稳固半年，3816 月出关；先暂缓大典并承担有限护路职责，余额不足的简礼和正式礼显示实际禁用原因。
- 同一服丹入口重走至第一重并主动退劫，仍是金丹圆满，伤势 0 → 2、丹药 0，重载后的修为与伤势保留。免费静养一月，伤势 2 → 1。基线“雷关已过”截图使用同一第一重的既有 `thunder-start.json`，没有手工设置胜负。
- 3817 月探明乱流；集中护住主潮不耗月，引舟一月至 3818 月。重载回水湾可见主潮已稳、侧岸回流仍在，换护侧岸再引舟一月，3819 月交队登岸、再次重载仍在彼岸。
- 礼庭另一组用正常角色 3520 月备份 `docs/golden-mid-to-nascent-20261116/normal-save-month3520.json`。在隔离副本通过既有出关命令与工作两月准备 3528 月、34449 灵石的导入档。通过正式界面分别选简礼、正式观礼和暂缓。简礼 60 中品，不耗月，重载仍显示简礼与到场两人；正式礼 2 上品 40 中品、2 月，实际出席衡璇院、澄渊宗两位轮值使者。另从暂缓礼仪赴潮隙，再回礼庭补行简礼，与澄渊宗使者交谈后返回舟边，舟队仍在此岸。正式礼后勘察一月、引舟两段各一月，3533 月靠岸。实际另见一次点击引舟后立即刷新、未等靠岸画面及保存提示，只读回中段；等靠岸可见并自动保存后重载，终点与测绘队均保留。

## 合并与验收边界

唯一领域外运行改动在 `src/battle-conclusion.ts` 的雷劫回执，使用本次已结算的 `nascentSoul.last`。礼庭往返仅切换本地场景，不结算年月；舟位与已有礼仪条件均沿用原领域状态。定向 Vitest 20 文件 133 项、`npm run typecheck` 和差异空白检查通过。全量、构建由整合方执行。

本轮是存档起点的分支复验。未从新建角色连续走到元婴，未逐一实玩全部续篇、装备、镇潮印组合、致死与十二合耗尽、礼宾名单组合；未验收窄屏、真人听感、Windows 或 Steam。

## 素材

使用内置 ImageGen 生成下列三件素材。底景沿用中国山水、石岸与海渡设定，茶案与测绘队保留透明背景。原始 PNG 保留在生成目录，游戏加载压缩 WebP。本轮运行资源随暂存交付。

### 潮隙双岸

原图 `~/.codex/generated_images/01a1f1e2-a5d5-7183-84c6-a25b9f12be01/exec-07279c8c-b789-40fb-9b63-d3d288914fd0.png`。运行资源 `public/art/nascent-crossing/tidal-channel-v1.webp`。

Wide horizontal 16:9 hand-painted realistic Chinese xianxia game environment, calm muted mineral blues, sea-green, warm weathered granite, detailed soft brushwork, morning side light. View across a narrow tidal channel at an ancient Chinese sea ferry. COMPOSITION for game sprites: near bank is a flat broad rock ledge ONLY on the far LEFT foreground, foot placement at 20% width and 78% height. Open blue seawater must fill lower middle around (34%,75%) where a pair of survey boats will be overlaid. Curving white ripples cross the channel with a sheltered midwater eddy at (43%,56%). A low believably connected rocky spit projects LEFT from the right bank into the middle distance, its flat landing at (53%,42%), water just beneath. Misty Chinese mountains, pines and small tiled roof on right hillside. Right third of image gently detailed for interface. No boats, humans, survey rods, labels, lettering, text, UI or magic graphics. Immersive landscape painting, not a map, plausible perspective.

### 礼案

原图 `~/.codex/generated_images/01a1f1e2-a5d5-7183-84c6-a25b9f12be01/exec-af776fed-910c-4d2e-90ff-b16e25ee6705.png`。运行资源 `public/art/nascent-crossing/ceremony-tea-v1.webp`。

Transparent background game prop, one fully isolated antique Chinese hardwood low ceremonial tea table for a realistic hand-painted Chinese cultivation RPG. Wide horizontal 3:2 canvas; viewed at a shallow downward angle from the front, matching a standing observer in a mountain courtyard. All four carved legs clearly visible, full width tabletop thick warm aged elm with visible grain and a modest carved apron, simple Ming furniture. On tabletop one small celadon pot and two celadon tea bowls, a closed cream paper greeting letter tied with muted red silk. Warm daylight from upper left, muted dignified colors, finely painted realistic brush texture. Subject fills frame with only small transparent margins. No people, floor, wall, background, carpet, lettering, symbols, western objects or labels.

### 彼岸测绘

原图 `~/.codex/generated_images/01a1f1e2-a5d5-7183-84c6-a25b9f12be01/exec-91d05b1f-c17c-4452-ae76-a6736e69e043.png`。运行资源 `public/art/nascent-crossing/surveyors-v1.webp`。

Transparent-background sprite of exactly two small anonymous Chinese surveyors working together in an ancient coastal cultivation world. Full body, boots to hair, with a little space between the figures. Left: standing in profile in a simple muted ochre short robe, holding a long straight bamboo survey rod vertically. Right: crouching in a dark blue-grey cloth robe, one hand holding down a small unrolled cream paper navigation chart on the ground. Both look at their work. Classical Chinese work clothing, tied hair, soft daylight upper left, realistic hand-painted painterly game art. No ground plane, scenery, text, markings or lettering, no label, no square background. Isolated figures and hand-held objects only, intended for a distant shoreline scene.
