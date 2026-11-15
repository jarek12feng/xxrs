# 2026-11-15 NPC 交接样板

## 已接入范围

- 听松山下 → 坊市摊位 → 坊市成品 → 回春散：掌柜确认宽口药罐木盖、托罐递出、抬眼示意、空手收回。首次940ms，同次交互内后续500ms；按键可继续交易，新的成功响应替换当前序列。
- 古渡侧堤 → 苏婉宁 → 公开安全落点：药队原有灵草4酬谢由她转交，理好药包、递出、对视、收势共1600ms，可略过。私留底图的灵石酬谢不播放灵草动作。
- 朝向：掌柜在左向右，主角在右向左；古渡主角在左向右、苏婉宁在右向左。站位及朝向由现场安排，不翻转文字。商贩气泡按脚点定位，避开抬高后的头部。

## 抽象边界

`src/presentation/handoff` 仅负责准备/递出/交接/收势配置、已提交响应的播放和图集裁切；复用现有 `actor-action` 的计时、后台停止、Esc、减少动态和卸载处理。场景提交原命令并确认已保存结果，共用层不结算、不发送命令、不修改随机种子或存档。

内容配置中的 `su-tide-work` 明确绑定**古渡重逢校图衣装**，不是通用女主形象。后续旅行、结契、休养应提供各自已核对素材；不能按人物名字套用这张图。两位人物的动作、表情与时长分别配置，不增加通用情绪、好感或赠礼系统。

原规则、存档版本及迁移策略不变。素材加载失败回退该场景原立绘，交互继续可用。初次挂载/读档不补播；关闭面板、切场、后台、略过和卸载均不改变交易结果。

## 素材及提示词

工具：内置 `image_gen.imagegen`；原图保留在本机 Codex generated_images，本项目使用副本。

|用途|参考|项目文件|尺寸|
|---|---|---|---|
|掌柜交接|`public/art/characters/market-steward.webp`|`public/art/handoff/merchant-v1.png`|1774×887 RGBA|
|苏婉宁古渡校图衣装|`public/art/companionship/shentinglan-work.webp`|`public/art/handoff/su-tide-work-v1.png`|2172×724 RGBA|

### 掌柜最终生成提示词

Create a production sprite atlas for this exact Chinese xianxia merchant, preserve face beard hair teal embroidered robe and painterly style. Transparent background. Wide canvas, FOUR equal-width columns in ONE row, full body feet baseline aligned, same scale and fixed torso position in each cell, generous empty margins, no text, no dividers. Merchant faces slightly RIGHT toward customer offscreen. Remove ledger and bamboo clapper during this transaction. Four consecutive natural handoff poses: 1 looks down calmly, holds small wide-mouth ceramic medicinal powder jar with wooden lid at waist with both hands; 2 extends jar gently toward RIGHT with one hand supporting base, eyes follow jar; 3 arm fully extended right offering jar, slight friendly closed-mouth smile and gaze toward customer; 4 empty hand withdrawing toward waist after releasing jar, composed friendly gaze. Jar must be solid Chinese ceramic powder pot NOT potion liquid bottle. Anatomically natural hands, distinct elbow/wrist movement, never merely rotate whole body. Each frame standalone cutout on true alpha, no shadows cast on background. Keep exact same person and clothes across four frames. Target 2048x1024 or wider.

### 女主最终生成提示词

Create four sequential full-body animation key poses for the exact same adult cartographer in the reference. Lock the ENTIRE existing outfit exactly: same sleeveless blue-gray ivory layered traveling dress, same waist sash, same boots, same braid, same face. Do not redesign clothes or add sleeves. This is a practical everyday handover of a small herb pouch. Four equally sized cells in ONE horizontal row on transparent background, identical body scale, standing location and foot baseline. Face toward LEFT. Replace map and pen with small cloth pouch of herbs. Pose 1 looks down checking pouch knot at waist. Pose 2 extends arms and pouch toward LEFT, attentive gaze toward colleague offscreen left. Pose 3 offers pouch slightly farther left, calm friendly face. Pose 4 empty hands return to waist after handoff, composed face. Hands and elbows change naturally, torso stays stable. Keep all feet in frame. Match reference painterly style. No labels, no scene, no extra figures. Strict same clothing as reference in all four cells. Wide 3:1 canvas.

随后用同一工具去除生成图残留的灰白背景：

Remove ONLY the pale white/gray background completely, including every gap between figures, arms and legs, to true fully transparent alpha 0. Preserve all four adult cartographer figures, their exact faces, outfits, poses, pouch, positions, size, canvas, and every foreground pixel. This is a sprite sheet extraction. No redesign, no added background, no haze or gray translucent field. Clean antialiased cutout edges on transparent canvas.

较早一版女主素材被工具安全系统拒绝；另一版增加长袖的候选不符合场景衣装，未接入。最终两张图均未覆盖原立绘。裁切坐标在 `content.ts`，掌柜末帧额外左裁48px，避免露出前帧药罐。

## 首轮 NPC 样板验证与边界（后续范围见末节）

- 9项针对性测试通过：真实规则购买、连续交易、失败未发布、女主灵草酬谢、略过无重复奖励、晚到响应取消、卸载和减少动态，以及原衣装回退。
- 隔离浏览器以真实组件及受控检查点检查两处交互，未读写用户存档；1280×720检查双击购买及朝向、气泡遮挡，1920×1080检查商贩站位与图集全姿态。未据此声称正常新档全流程、不同关系阶段或所有分辨率均已验收。
- 手部、目光和神态为四段独立关键姿态，不是整张立绘摇晃；也不是逐帧骨骼动画。主角保留既有站姿，本轮未制作主角专用接物手势。
- 已保存图集检查截图 [poses.jpg](poses.jpg) 与最终720p商贩现场 [merchant-720.jpg](merchant-720.jpg)。
- 可用 `npm run dev -- --port 5197 --strictPort` 后打开 `/tools/handoff-review.html` 重看隔离样板。它不进入生产构建入口，不使用本地存档。

最终验证：全量 `npm test` 为303文件1904项，1903项通过，既有180组构筑重放一项超时（180秒）。随后原样单独执行 `npm test -- tests/expedition-styles.test.ts`，10项全部通过，用时132.06秒，未改规则或超时值；这不是另一次全量绿灯。最终两份 handoff 测试9项复测通过。生产构建通过（Vite22.91秒，既有大分块提示保留），发布目录含两张动作图集，`git diff --check`通过。

## 2026-11-15 双方交接与最终范围调整

用户最终明确：普通商贩不必增加主角完整接物，优先把女主互动做完整。坊市保留 NPC 简短递物反馈与原有主角站姿，首次940ms、重复500ms；不加载主角药罐图集。女主古渡交接改为准备、递出、承接、接稳、收回五拍，总计仍1600ms，双方共用同一帧和一个播放器。物品只在接稳一拍从女主图集切到主角图集，不在动画中结算资源。

主角沿用 `heroArt` 的当前境界投影：金丹为青白云纹衣装，元婴为月白深蓝衣装；古渡剧情合法状态为男主金丹及之后，未接入炼气或筑基接物素材。女主保持该场景专属蓝灰米白衣装。两套主角姿态均面向她，伸手抬至灵草包的承接高度；收回时手肘、手腕和物品发生变化，不做整张立绘晃动。场景未加载或加载失败时保留当前衣装的站姿，不阻塞交易，完整双人表现以两张图集成功加载为前提。

截图：`golden-pair.jpg`、`nascent-pair.jpg` 展示五拍对应衣装；真实组件在隔离页面核对女主交接开始、操作立即可用与结束回站姿。它仍是关键姿态样板，不是逐帧骨骼动画，不代表其他女主场景、关系阶段或全流程已验收。

### 主角素材生成记录

使用内置 imagegen；项目文件为 `public/art/handoff/receiver-golden-herbs-v1.png` 和 `receiver-nascent-herbs-v1.png`。最初的商贩男/女主接物、筑基候选按最终范围移出项目，原始生成文件保留在工具输出目录。

#### golden

原始提示词：

Production game sprite atlas, exactly FOUR full-body poses arranged left to right in four equal width cells on true transparent background, landscape 2048x1024 if possible. First reference is the character identity and EXACT existing realm costume to preserve, second reference ONLY for the handoff item. Draw ONLY the first reference character four times, never draw the second reference person. Preserve first reference face, hairstyle, accessories, colors, embroidery, sleeve style, footwear and illustration rendering exactly. Character faces screen LEFT in ALL poses. Stable planted feet and head aligned on same baseline and cell relative x, constant full-body scale, no stepping, no body shaking, full uncropped feet and hair, ample transparent margins between cells. Natural receiving action with individually articulated shoulders elbows wrists and fingers, restrained attentive expression, gaze toward person offscreen left. Pose 1: empty hands slightly raised near waist, waiting. Pose 2: BOTH EMPTY hands extended to screen left at lower chest height, palms cupped ready to receive; NO OBJECT. Pose 3: SAME extended receiving hands now securely supporting ONE small tied beige cloth herb pouch with green leaf emblem, at lower chest height. Pose 4: elbows bend inward, holding same small tied beige cloth herb pouch with green leaf emblem close at waist, slight appreciative nod. Item must match second reference, small enough for two hands. No item in first two poses. No text, no panels, no scenery, no ground shadows. Do not redesign costume or gender.

手位校准提示词：

Edit this exact 4-pose transparent sprite atlas. Preserve canvas 1774x887, four equal cells, character identity, realm costume details, feet and torso/head registration and all existing pixels except the necessary arm/hand/item changes. For ONLY pose 2 and pose 3 (middle two figures), raise BOTH receiving hands by 65 pixels, by naturally bending elbows and lifting forearms, keep shoulders and feet fixed. Pose 2 hands must be empty and cupped at upper chest height, palms towards left. Pose 3 both hands securely support the existing tied herb pouch at the identical upper-chest hand position; shrink that pouch by 20 percent to match the giver's small pouch. Pose 4 retain the original hands down close to waist, shrink its pouch by 20 percent as well. Pose 1 unchanged. Do NOT move whole figures, do NOT change clothes/face, no extra props. Keep exact transparent background, clean edges, no backdrop or text.

最终源文件：C:\Users\fengjie\.codex\generated_images\01a1df8b-f3c2-73e0-b0d2-bc4700aac5f7\exec-c649344a-d646-4bc2-8f40-65f4147dcfb6.png

#### nascent

原始提示词：

Production game sprite atlas, exactly FOUR full-body poses arranged left to right in four equal width cells on true transparent background, landscape 2048x1024 if possible. First reference is the character identity and EXACT existing realm costume to preserve, second reference ONLY for the handoff item. Draw ONLY the first reference character four times, never draw the second reference person. Preserve first reference face, hairstyle, accessories, colors, embroidery, sleeve style, footwear and illustration rendering exactly. Character faces screen LEFT in ALL poses. Stable planted feet and head aligned on same baseline and cell relative x, constant full-body scale, no stepping, no body shaking, full uncropped feet and hair, ample transparent margins between cells. Natural receiving action with individually articulated shoulders elbows wrists and fingers, restrained attentive expression, gaze toward person offscreen left. Pose 1: empty hands slightly raised near waist, waiting. Pose 2: BOTH EMPTY hands extended to screen left at lower chest height, palms cupped ready to receive; NO OBJECT. Pose 3: SAME extended receiving hands now securely supporting ONE small tied beige cloth herb pouch with green leaf emblem, at lower chest height. Pose 4: elbows bend inward, holding same small tied beige cloth herb pouch with green leaf emblem close at waist, slight appreciative nod. Item must match second reference, small enough for two hands. No item in first two poses. No text, no panels, no scenery, no ground shadows. Do not redesign costume or gender.

手位校准提示词：

Edit this exact 4-pose transparent sprite atlas. Preserve canvas 1774x887, four equal cells, character identity, realm costume details, feet and torso/head registration and all existing pixels except the necessary arm/hand/item changes. For ONLY pose 2 and pose 3 (middle two figures), raise BOTH receiving hands by 65 pixels, by naturally bending elbows and lifting forearms, keep shoulders and feet fixed. Pose 2 hands must be empty and cupped at upper chest height, palms towards left. Pose 3 both hands securely support the existing tied herb pouch at the identical upper-chest hand position; shrink that pouch by 20 percent to match the giver's small pouch. Pose 4 retain the original hands down close to waist, shrink its pouch by 20 percent as well. Pose 1 unchanged. Do NOT move whole figures, do NOT change clothes/face, no extra props. Keep exact transparent background, clean edges, no backdrop or text.

最终源文件：C:\Users\fengjie\.codex\generated_images\01a1df8b-f3c2-73e0-b0d2-bc4700aac5f7\exec-94a737b3-7a50-4860-a04b-7e42d410dc0a.png




提交前独立快照验证：以caf807a为基线，仅携带本次交接改动，`npm test -- --maxWorkers=4`通过299文件1876项（444.88秒）；生产构建通过（Vite23.63秒，保留既有大分块提示），`git diff --check`通过。此时远端主分支已前进到d7b3835，后续保留远端更新并进行合并定向验证。

合并结果验证：保留d7b3835的对白、音效和洞府更新，仅两份记录文件发生追加位置冲突并保留双方内容。场景项目114文件460项通过（122.34秒），交接/古渡规则2文件10项通过（7.43秒），生产构建通过（Vite23.09秒，既有大分块提示保留）；差异检查通过。未重复全量，前述299文件1876项是交接提交独立快照的完整回归。
