# 2026-11-17 洞府活动现场与岁月表现

## 范围

七种日常活动经 `presentation/practice-scene.ts` 独立配置现场：吐纳临山静台、凝神洞中静室、研读灯下书案、劳作山居灵田、采药山间药园、历练演武台、养伤药香暖阁。灵田新制作，其余复用已检查的现有素材。背景改为组件内部独立图层，不再被洞府全屏透明背景样式吞掉。

既有三段动作同步光色、流云光影和月相提示，显示回执实际耗月与当前修行年月。加入劳作锄具、采药药篓和研读案几，调整各现场人物落点。计时仍复用 actor playback；单次结束停止 CSS 循环，自动行动可连续播放，切换未执行项目不沿用“已过年月”，后台和减少动态效果沿用公共取消机制。未改变领域命令、结算、随机数、存档版本和迁移策略。

## 素材

- 新图：`public/art/practice/spirit-field-v1.webp`，1672×941，500904 bytes，内置 imagegen，生成原图保留在 `/Users/admin/.codex/generated_images/01a1e700-ce55-7003-81c9-5c3bd5c89775/exec-c0f43240-09dc-4786-bbff-243c0099b237.png`。
- 提示词：Chinese xianxia cultivation PC game, landscape 16:9; spirit farmland beside mountain hermitage, tilled earth furrows, rows of green grain, irrigation channels, bamboo fence, wooden water wheel, layered Chinese mountains and pines. Painterly Chinese landscape game art, jade green and warm earth, broad flat working path at left-center x28% y78%, open sky, rustic tiled tool shed. Morning daylight; no people, text, UI or watermark.
- 复用：`mist-herb-garden.jpg`、`sect-arena.png`、`apothecary.jpg`、`moon-terrace.png`、`inheritance-room.webp`、`lamp-room.webp`。

## 检查与边界

`tools/practice-preview.html` 为不读写存档的隔离预览，使用正式 PracticeStage 和洞府全屏 CSS。浏览器1280×720逐项检查七种现场、三段光色/动作、切换与暂停。此处是隔离表现检查，不是正常存档全流程或 Windows/Steam 验收。人物仍复用现有境界姿态及程序化动作，未制作新的逐帧劳作/采药人物图集；场景不是可独立旅行的新地图，不增加种田经营系统。

验证：全量327文件2029项通过（92.90秒），生产构建通过（既有大包警告保留），`git diff --check`通过。新增回归覆盖活动背景切换、未执行预览不显示旧耗月、单次动作结束停止动画；更新真实App保存后劳作演出测试，检查灵田和锄具，保留保存失败不播放断言。截图见 `field.png`、`garden.png`。工作区另有并行开局/旅行/战斗显示修改，本轮未提交或推送。

## 第二批：简单人物动画与朝向

用户追加要求“动画还是得做下，不要复杂，符合场景，注意人物动作朝向”。新增四境男性主角各一张6姿态透明图集，分别为扶锄/落锄、摘药/入篓、静读/翻页；三项活动使用双帧小动作，不再用整张站姿摇摆、外置锄头或悬浮书本代替。生成时参考对应境界站姿，衣装不跨境混用。四张图合计约1.21MiB，每场只加载当前境界图集；原图路径、帧序见 `motion-assets.json`，完整提示词见 `motion-prompt.txt`。

`PracticeActor.vue` 负责图集裁切和缺图回退，`practice-motion.ts` 负责只读帧序和已检查的脚底基线；同一单张图内换裁切，避免每帧换资源。所有日常作业统一朝右，物件由同一帧双手握持；练剑通过共享 CharacterSprite 的 facing=1 校正不同原图方向，剑光跟随人物，只在出剑阶段播放。呼吸/入定/收功沿用现有三姿态。三段共3.6秒保持，停止/后台/减少动态效果沿用公共播放控制，不增加年月结算。旧女性存档继续已有女性图回退，不替换为男性图集。

验证：四张原图逐帧检查透明度、帧边界与朝向；1280×720浏览器实际检查炼气挥锄/采药、筑基研读、金丹劳作、元婴采药及炼气练剑起势/出剑。图集按脚底/衣摆底部对齐，校准后动作不会因单元格留白不同改变落点。截图 `work-stroke.png` 为落锄状态。全量328文件2035项通过（92.02秒），最后基线校准后3文件31项复测通过，生产构建和diff检查通过；构建仍有既有大包提示。未做正常存档长时间连续活动或Windows/Steam性能验收；没有复杂骨骼动画，本批为两帧动作与现有三姿态的轻量组合。未提交推送。
