# 灯下之约 · 江灯相依

[播放 25 秒预览](jiangdeng.mp4) ｜ [分镜取样](shots.jpg) ｜ [游戏内截图](in-game.png)

## 实现与播放

沿用筑基和归卷的 Canvas 演出窗口、绝对时间取景、前后景分层、图层叠化和原有声音总线。游戏只按需加载 WebP 与 Ogg。文档中的 MP4 由同一绘制函数按每秒 24 帧取样，混入独立配乐，末尾淡至黑场。游戏中还会出现跳过按钮、脚步与落笔提示声，末尾淡回现场。对白用字幕。

筑基需从商议转为明确结契。金丹需完成行礼，信物与约定来自已落地的选择。写下“同行”后，她将手放进对方掌中，两人相视、抵额，再从背后看江灯。落脚、抬眼、合指使用分姿态绘画。相拥使用双人立绘和叠化。完整时序见[分镜表](../../src/oath-cinema/README.md)。

| 当次约定 | 苏婉宁的最后一句话 |
| --- | --- |
| 筑基窗下交换信笺 | 这纸上头一处，咱们何时去？ |
| 长关出关报平安 | 往后你出关，先捎封信。我在家等你。 |
| 远行互留信路 | 你换了落脚处，记得写信告诉我。 |
| 约定缺失 | 再陪我看一会儿江灯吧。 |

金丹礼后仍由玩家点选共餐。尹照川保留原十五秒演出。点击跳过、Esc、降低动态、失焦暂停和四秒加载超时沿用公共窗口。画面不发送游戏命令。素材准备时若抵额画面缺失，相视镜头延长至江灯镜头切入。

## 游戏内验证

使用本地生产构建，Chrome 1280 × 720，独立浏览器存档。读取金丹行礼前的测试存档，开启声音，从“圆满与凝婴”进入“故人来信与约见”，选择“点灯行礼，互换信物”。该样本选了归路图和出关报平安。

分别完整播放和按 Esc 跳过。两次均加载了归路图、苏婉宁各姿态图与专属配乐。完整播放从画面就绪到退出约 24.9 秒。

第三次在同一庭院重新约定远行留信，走到桌前换成素绳，再行礼。画面中[两人掌心各有一截绳结](cord.png)，[抵额时的字幕](promise.png)也随之变为“你换了落脚处，记得写信告诉我。”，完整播放约 25.1 秒。

三次分别比较演出开始和退出时的当前存档，内容一致，行礼状态均为 `witnessed`。未在 Steam 客户端或其他硬件上实测。

## 素材

- 内置 imagegen 以[抵额图](../../public/art/oath-cinema/embrace.webp)和[礼服立绘](../../public/art/companionship/shentinglan-ceremony.webp)为参考。四张透明图经 Sharp 保留 Alpha 转为 WebP。背景、信物、托掌、笔迹及抵额近景均复用本项目已有素材。
- [江灯相依](../../public/audio/original-v1/cinema-vow-su.ogg)由[乐谱](../../tools/journey-scores.mjs)和原有合成器生成。运行 `node tools/render-realm-music.mjs vow-su`，需要可用的 FFmpeg 或设置 FFMPEG 路径。两个声部从原有结契曲动机展开，18.45 秒钟音落在靠近的一刻，末尾留给字幕与江灯。

## 最终提示词

### [steps.webp](../../public/art/oath-cinema/steps.webp)

Animation production sprite atlas, 3:2 landscape, transparent background. Exactly SIX equal-sized FULL LENGTH keyframes of only the same adult Chinese woman from the second reference, walking toward screen LEFT, in a two-row three-column grid. Left facing 3/4 profile nose left. Identical face, thick dark braid, golden blossom hairpin, muted vermilion hanfu embroidered with small gold plum blossoms, cream trim and deep red sash matching reference two. Warm evening rim light as in reference one, fine hand painted detailed guofeng Chinese game illustration. A slow graceful walk cycle. Show her taking consecutive steps from right to left, arms relaxed and sleeves swinging gently; in the first frame a boot reaches left, second weight transfers, third passing pose, fourth opposite boot forward reaches left, fifth weight transfers, sixth closing step. Her eyes start downcast and she looks up by the last frame. Flowing hem and sleeves trail to right. Each cell is a separate complete figure from head to shoes, centered within cell, consistent head height, matched scale and baseline, no overlaps. Keep wide transparent vertical gaps at x=33%,66% and a horizontal empty gutter at y=50%. Transparent background, no scenery no text no ground no labels or grid lines. No men.

### [gaze.webp](../../public/art/oath-cinema/gaze.webp)

A very wide landscape PNG transparent two-actor sheet for a Chinese game with TWO SEPARATED upper body portraits of exactly the SAME ADULT COUPLE as reference 1, high detail, exactly his and her handsome faces and hair jewelry. Paint the moment JUST BEFORE he puts his arm around her. BOTH EYES OPEN, both smiling, looking into each other's eyes, warm, loving, intimate, side profiles facing inwards but APART with a broad transparent gap (at least 15 percent of canvas) between them. They do not touch or overlap at all. Man center at x=23%, left half, in same green and ivory bamboo embroidered hanfu, topknot with sage green ribbon, looking slightly down towards right. Woman center x=77%, right half of frame, looks slightly up towards left and smiles, a thick dark braid over her shoulder, small gold plum blossom hairpin, red silk embroidered with gold plum blossoms with cream collar as reference. Framed from above their heads to the waist. Entire silhouettes separated by a clear vertical transparent gutter in the middle of canvas. Portraits extend down to bottom edge, no hands. Gorgeous fine painterly guofeng digital illustration with luminous soft amber golden sunset rim light along hair, wisps blowing to the left, rich color and fine graceful ink linework, same painterly realism as reference, Chinese aesthetic. TRUE ALPHA TRANSPARENCY, no background, no scenery, no text.

### [touch.webp](../../public/art/oath-cinema/touch.webp)

A transparent square game sprite sheet with exactly THREE separate wide horizontal strips stacked vertically in strict order, NO background. Beautiful cinematic close-up, only a man's LEFT-side extended forearm in sage green and creamy ivory sleeves with bamboo embroidery, and a woman's RIGHT-side forearm in red with gold plum embroidery and cream cuffs, matching their clothes in the reference. Only two hands per row, natural hands with anatomically correct fingers and wrists, warm golden rim lighting. This is a sequence of three hand drawn animation frames in exactly the same camera position and scale, side view, wrists and sleeves extending ALL the way to left and right edges, both hands in middle. TOP row y=16%: his larger open hand palm up, her slender hand palm down gently reaching toward his, their fingertips almost touching. SECOND row y=50%: she has laid her hand in his upturned palm, touching, both hands still open and relaxed. THIRD row y=84%: he has curled his fingers gently around her hand, she returns the tender clasp as they hold hands. All three pairs are isolated, each occupying its own nonoverlapping third, with CLEAR EMPTY HORIZONTAL GAPS at 33 and 66 percent canvas height for cutting. Sleeves and hands ONLY. No objects or props, no rings, no faces, no text. High detail Chinese xianxia guofeng painterly illustration, painterly realistic anatomy matching reference. Transparent background.

### [together.webp](../../public/art/oath-cinema/together.webp)

Vertical transparent cutout, a single FULL-LENGTH back view of the SAME adult Chinese couple in the first reference. They stand side by side with their backs to camera, facing away, gazing out over a river (do NOT draw river or scene). Young man on left with his right arm tenderly wrapped about her shoulders, she nestles at his right side, her head resting against his shoulder. Both faces turned away. He is a head taller, Chinese high half topknot tied with green ribbons, long flowing dark hair, same ivory and pine green bamboo embroidered hanfu as first image. She wears the vermilion red full length silk hanfu gown, dark red belt and gold plum blossom hair pin from reference 2. Her thick braid is visible down her back. Warm sunset outlines hair, folds in robes. Breeze lifts long tails of ribbons and lower hems to left. Very tender peaceful gesture. Full length visible from head to shoes, nothing clipped. Match exquisite fine painterly Chinese guofeng watercolor rendering of characters. PNG alpha transparent background. No ground, no shadow, no scenery, no sky, no other figures, no lettering.
