# 初次感气与试剑坡

## 触发方式

- [初次感气](breath.jpg)在初到听松点击药包、搬上石阶、放缓呼吸。仅在已保存的到岸阶段由 `unloaded` 变为 `sensed` 时播放。约 4 秒内，近雨放缓、三股灵息绕过衣袖、掌边水珠落地。前后层分列 Phaser 人物深度两侧，取实时位置、身高和朝向。原有 `discern` 提示经场景声音通道播放。求道选项一直可操作，选择后结束。读档、场景重建和未成功的尝试不重播。
- [首次御剑](crossing.jpg)在试剑坡等季衡所指的红绳垂下，再踏剑试飞。只在手动托稳且原研习命令成功保存、御剑状态由 `none` 变为 `practiced` 后进入。0–3 秒红绳复起，季衡留在坡上。3–9 秒越过松梢，风卷松叶，远处飞鸟掠过。9–15 秒穿出云隙，收剑落地。配乐沿用出发地，山风与起落提示走行旅声音通道。暂停、继续、跳过及减少动态共用原试飞播放器，普通行旅不挂载这些图层。原有一月研习与落地选项保持不变。

两场均不写存档或推进年月。Esc 可结束表现。隐藏窗口时，渡口终止短特效，试飞按原时钟暂停。可选松崖图层缺失时保留原场景、人物与操作。渡口未能挂载 Phaser 时保留文本和选择。

## 新素材

内置 ImageGen 生成透明 [松崖](../../public/art/wayfaring/lesson-pine.webp)，Sharp 保持 1024×1536 和透明通道，以质量 90、effort 5 转为 WebP。其余使用既有角色、背景和音效，鸟翼、风叶、绳尾与雨水按演出进度计算。

> Use case: game asset. A single isolated tall crag with beautiful Chinese Huangshan pines growing out from it, in transparent background, vertical 2:3 format. Exquisite hand painted Chinese fantasy xianxia matte painting with delicate realistic ink brush texture. Silhouette of a steep broken tapered narrow dark blue-green granite peak, golden warm sunlight raking across its upper right surfaces and leaves. A dramatic gnarled ancient pine with dark jade needles growing from summit and winding out horizontally to the left. Several smaller windswept pines growing low right. Long vertical striations, sparsely mossed. Rich nocturnal deep indigo shadows. This is a parallax foreground cutout so keep all branches and rock inside frame left right and top, but the mountain extends all the way off bottom edge. No detached rocks, no floating island. No other peaks, no clouds, no sky or ground, no text, no characters, no border. Transparent background.

## 验证边界

定向运行 `node node_modules/vitest/vitest.mjs run tests/first-breath-crossing-ui.test.ts tests/scene2d-ui.test.ts tests/travel-journey-scene-ui.test.ts tests/action-feedback-ui.test.ts`，4 个文件共 57 项通过。覆盖感气成功、读档不重播、求道操作、试飞保存失败、成功后单次结算、Esc 与跳过落地。

关键帧使用桌面浏览器独立挂载实际组件。渡口从新角色进入，试剑坡使用筑基测试角色，均点击现场操作。截图不代表完整流程实玩、真人听感、窄屏或 Steam 验收。
