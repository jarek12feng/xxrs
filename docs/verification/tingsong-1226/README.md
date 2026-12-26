# 渡口搬药与初见听松宗

同日更新见[从石阶到诸峰的演出与配乐](camera.md)。下文保留初版静景与渡口动作的验证记录。

2026-12-26，男主新档，Chrome 独立浏览器环境。按「踏入仙途」进入渡口，从积水边拾起药包，读温蘅的引荐纸，辨药，选志向，听陆迟向船家问话，查看漂回的药篓，答应一同上山。

## 现场

入画时沿用听松药坪的[《山河万里》](../../../public/audio/grand-v2/grand-mountains.ogg)，压低山风。远望和回望共用同一段配乐，入药庐时交还现场音乐。

正式构建开启声音后，记录到山门和远望的同一音乐播放器进度从 1.71 秒走到 4.66 秒，远望时音乐音量值 0.4497、山风 0.075。进入药庐后两条旧轨均停止并释放资源，[《灯下辨青痕》](../../../public/audio/emotion-v1/herb-lamplight.ogg)播放至 5.83 秒。陆迟下山未请求 quay-steps，保留三声铃和滴水。另在搬药中按 Esc、重载，药包已放好，能展开引荐纸，没有重复剑光。

- [搬药过程](carry.webp)取自 1280×720 画面的连续局部截帧。少年原地蹲下，双手托药走上高处，放稳再收手。地面药包和手里药包分时显示。剑光在收手后出现。
- [山门全景](gate.webp)取自 1920×1080 画面。听松渡口到山门药庐保存成功后，沿石阶看见宗门匾额、云桥和山峰。可以直接入药庐。
- [遥望诸峰](peaks.webp)取自 1280×720 画面。远望时陆迟提起药队过桥和父亲歇脚的地方。采用同一张画的局部放大。可回望、继续或按 Esc 进入药庐。
- 减少动态效果时跳过搬运动作，山门两种构图直接切换。实测 Tab、回车和 Esc，刷新后继续在药庐。没有新存档字段或额外行程命令。未做真实玩家首玩或扬声器听感验收。

## 美术来源

使用内置 image_gen 获得原图，转码为 WebP。以下为生成提示词。

### [听松山门](../../../public/art/initiation/tingsong-gate.webp)

Create one full bleed panoramic 16:9 wide Chinese xianxia game environment, high end painterly cinematic digital illustration, immersive atmospheric perspective in blue jade, pine green, misty silver and pale apricot first sunlight after rain. First person POV of a young village herbalist seeing the mountain sect for the first time, standing on wet ancient grey stone stairs looking UP in awe. No player in frame. In the immediate foreground a single breathtakingly monumental traditional Chinese shanmen, imposing tall weathered carved bluish stone piers supporting heavy dark timber dougong brackets and dark sweeping upturned tiled roof, timeworn bronze hanging bells and small touches of muted gold. High central dark wooden horizontal plaque with EXACTLY three large legible Chinese characters “听松宗” in gold brush calligraphy left to right, no other text. Gate fills most of the width. Central passage is extremely wide and open, a natural frame through which we have an expansive **clear long view of the mountain sect itself** across the valley. Beyond the gate are several spectacular steep pine-clad peaks rising above drifting seas of luminous white cloud, distant sunlit intricately detailed Chinese temple halls and pavilions on separate summits, a delicate arched stone bridge spanning the mist leading towards them; slender waterfall tumbling to the right. Tiers of space; magnificent scale through two or three very tiny disciples in traditional pale robes on distant stairs. Dark wind-swept pines frame the outer edges. Wet steps catch broken reflections. Quiet lived-in details, romantic Chinese landscape painting sensibilities, refined semi-realistic brushwork, beautifully composed widescreen PC game keyframe. No foreground figure or hands, no modern objects, no UI, no borders, no title, no watermarks, no fantasy magic portal or floating islands.

### [搬药六姿](../../../public/art/initiation/youth-parcel.webp)

参考仓库内的 [少年站姿](../../../public/art/hero-life/youth-idle.webp) 与 [渡口药包](../../../public/art/initiation/ferry-herb-pouch.webp)，使用透明背景。

Make a production 2D game animation sprite sheet on transparent background. EXACTLY SIX separate full-body sprites of the SAME young male herbalist from reference 1, arranged in an evenly spaced grid THREE COLUMNS BY TWO ROWS. Landscape 3:2 sheet, six equal square cells. NO borders, no words, no numbers, no shadows, no floor or scenery. Match reference 1's detailed semi-realistic handpainted Chinese period RPG style, same face, proportions, tied-up hair, sage-green sleeveless tunic with cloth sash, beige short sleeves, trousers and tall wrapped boots. Same exact young man facing RIGHT in right-facing three-quarter profile in EVERY frame. All six have identical anatomy scale, feet on each cell baseline, whole body including boots visible. Empty transparent gap around each, absolutely no touching. This is a sequence of DIFFERENT poses. He is moving a heavy rectangular beige linen wrapped soft bundle of dried medicine with the dark red string bow from reference 2, about as wide as the man's shoulders. TOP LEFT 1: leaning forward from hips, legs a little bent, EMPTY hands reaching down in front to pick something up. TOP CENTER 2: low deep squat, reaching down, both hands holding the bundle on the ground just in front of his boots to the right. TOP RIGHT 3: rising in a half squat, both hands supporting the bundle at knee height from below, back still bent. BOTTOM LEFT 4: standing taking a long step forward to right with his near leg forward, both arms cradling the bundle at waist height, looking down at it. BOTTOM CENTER 5: standing walking to right, feet passing each other, back heel raised, both arms cradling the bundle at waist height. BOTTOM RIGHT 6: taking a long stride to right, opposite leg forward, holding the same bundle at waist with both hands. The same beige rope tied parcel is clearly visible in each pose except the first. Keep transparent padding. Six isolated sprites.
