# 筑基内比人物与空场背景 · 2026-11-16

用途：补齐既有三位具名同门的场上人物，未新增身份、装备、数值或战斗规则。使用内置imagegen生成，原始PNG保留于本目录，发布资源经cwebp质量85压缩（角色高640px，背景宽1600px），保留alpha。版本1不覆盖原tingsong.webp。

|角色|衣装与器物锚点|原生朝向|生成原文件|
|---|---|---|---|
|许砚舟|土灰褐交领衣、布护腕、沉稳掌势|左|exec-1c4cebcd-63df-4129-8aa9-693e6db1013e.png|
|温序|浅青绿药师长衣、深青腰带、木簪、药囊|左|exec-fda511dc-9876-4dcd-82f2-fa5717004e83.png|
|沈砺|蓝灰窄袖、束发、低持中式直剑|左|exec-3423c127-5f28-4082-a3b9-ce1699740cd5.png|
|松间石台空场|保留原石台、松树、观众、亭台与山景，去掉中央固定剑客|不适用|exec-031f6e81-da52-4b93-bf17-3a2dbb019211.png|

原文件目录：`/Users/admin/.codex/generated_images/01a1d41e-39cb-7320-82dd-858d0e0ab47d/`，已复制入本项目，不依赖该目录发布。

共同生成prompt（transparent_background=true）：

> Create ONE full-body transparent PNG game character cutout, portrait composition. [character description] Hand-painted realistic Chinese xianxia RPG illustration, subdued ink-and-gouache texture, restrained fine detailing. Entire body feet hair and weapon fully inside image with margins. Standing balanced with both feet grounded. Three-quarter view with face eyes chest and sparring intent facing LEFT, opponent will be to the left. No floor, no scenery, no shadow oval, no text, no border, no magic VFX, no additional characters. Traditional Chinese clothing only, no Western fantasy elements. Transparent background.

Character descriptions:

- Xu Yanzhou, a sturdy male cultivation sect disciple around 35, angular calm face, tied black hair, earth-grey and muted brown cross-collar Chinese robe, dark cloth wrist wraps, plain boots, palms held ready for respectful martial sparring, no weapon.
- Wen Xu, a slender male cultivation sect medicine scholar around 30, thoughtful gentle face, tied black hair with simple wooden hairpin, pale sage-green cross-collar robe with neat narrow sleeves and dark teal sash, a small cloth herb pouch on belt, one hand forming a restrained qigong gesture, no weapon.
- Shen Li, a lean athletic male Chinese swordsman around 28, sharp composed face, tied black hair, slate-blue narrow-sleeved cross-collar robe, simple charcoal boots, holding a traditional straight Chinese jian low angled toward the left, no armor.

背景编辑以 `public/art/sect-contest/tingsong.webp` 为参考，transparent_background=false：

> Edit this Chinese xianxia sect sparring courtyard background. Remove ONLY the two large central sword-fighting men and all their swords, trails and effects, seamlessly reconstruct the empty stone platform, distant railing and scenery behind them. Keep the audience on stairs and in pavilions, pine trees, buildings, mountains, composition, lighting, stone paths exactly matching the reference. This will be the empty arena background beneath interactive character sprites. No text. Landscape 16:9.

目视：三位同门全身和武器未裁切、衣装各异、眼神朝左；实景可透出石台，无实体矩形底框；背景中央固定剑客已移除。三位对手目前使用一张立绘配共享进身/受击/退回演出，不声称已有独立骨骼、手臂动作或面部表情动画。玩家使用既有筑基男主姿态。证据见 `docs/normal-play-20261116/ledger.md` 内比补验节。
