# 听松入门、石涧与过场复核

2026-12-13 在隔离 Electron 用户目录检查男修路线，沿用项目检查点和存档副本。图片文件名中的 720、1080 指窗口内容区高度。过场按演出时间在 1600 × 900 画布取帧。

## 场景与点击

| 场景 | 本轮复核 |
| --- | --- |
| [标题](720-title.jpg) | 完整版首屏收起版本和构建说明，系统菜单中保留。 |
| [听松药坪](720-kit.jpg) | 季衡与主角隔案相对。用鼠标点木匣，打开[三册抄本](720-opened-book.jpg)。 |
| [药庐](720-main.jpg) | 分别点[药工](720-opened-person.jpg)、[竹篓](720-opened-basket.jpg)、[航图](720-opened-objects.jpg)，确认三处入口独立。 |
| [石涧旧药窟](720-cave.jpg) | 药床和槽中的水光共用落点。来招改变水光，减少动态效果时保留静态提示。 |
| [云外石台](720-golden-month1866.jpg) | 用第 1866 月存档检查落脚点与[静修入口](720-opened-chamber.jpg)，在 720p 调开人物与入口。 |
| [外海古渡](1080-normal-save-month2939.jpg) | 用第 2939 月存档查看码头全景，在 720p 点[古渡人物](720-opened-friends.jpg)检查交谈区。 |
| [古渡静室](1080-normal-month3853.jpg) | 用第 3853 月存档检查未选目标时的窗景与目标文字。 |

桌面宽度至少 1100 px 时，云外石台、外海驻地与古渡、古渡静室空闲时将地点和目标分置两角。阅读、对话和操作确认保留侧栏。

## 演出与声音

- 凝丹检查第 1、2.5、[3 秒](check-golden-3.jpg)的烛芯、焰根与蜡面反光。穿云检查第 11、[13](check-cloudWall-13.jpg)、14.5 秒的船底碎浪。沉井检查第 9、[10](check-well-10.jpg)、11.8 秒的石槽亮点和水面反光。
- 序章和十二段过场按各自音轨降低 4 dB，日常、行路及独立音效保留原有音量设置。筑基、凝丹、凝婴分别加入低弦回响、收紧后留白的鼓点、雷歇后的应答。三曲编码后时长为 18、20、25 秒，FFmpeg 测得综合响度为 −14.6、−15.0、−14.2 LUFS，均为播放器调节前。
- 斗法曲沿用原旋律，按八个乐句编排鼓点。双声道 44.1 kHz 解码得到每声道 1,693,440 个采样点，仍为 38.4 秒。响度范围由 0.5 增至 4.0 LU。首尾左右声道采样差均低于各声道合并统计的相邻采样差第 95 百分位。鼓点按乐句循环，不依赖战斗状态。
- 删除旧的 `public/audio/original-v1/breakthrough.ogg`。筑基仍使用 `public/audio/breakthrough-v1/breakthrough.ogg`，保留母带。

## 资源与复现

图像生成的[提示词](prompts.txt)和两张原图存于本目录。[药工及案几](apothecary.png)参照现有 `public/art/scene2d/opening-people-v1.png`。药工裁区为 `776:887:0:0`，书案为 `882:671:892:216`，分别缩到宽 464、512 px，输出至 `public/art/initiation/mending.webp` 和 `manual-desk.webp`。[药床](bed.png)按原比例缩到宽 768 px，输出至 `public/art/qi-progression/reverse-bed.webp`。均用 Lanczos 缩放、libwebp 质量 92 编码，游戏只加载切好的 WebP。

在项目根目录执行以下命令可用本地 FFmpeg 重新生成这四首配乐。斗法读取 `audio-masters/original-v1/trial.wav`。

```powershell
$env:FFMPEG = (Resolve-Path 'node_modules/ffmpeg-static/ffmpeg.exe').Path
node tools/render-realm-music.mjs foundation golden nascent
node tools/render-trial-music.mjs
```

以上为桌面抽查、音频片段试听与文件测量。未覆盖所有角色和剧情分支、全程连续游玩、真实音响设备、低配帧率或 Steam 打包版。
