# 五卷现场声音复验 · 2027-01-01

男主江畔，Chrome 1280×720，正常动画。用游戏导入入口加载代表性沿途存档，鼠标确认操作，天门处用 Esc 撤回。取游戏实际播放的 HTML 音轨，在浏览器内按当前音量录成 24 kHz 单声道 WAV。以下片段保留现场音量，未拼入另外播放的原声，也未归一化。各段从独立节点进入。

| 卷 | 场景与听点 | 默认音量 | 低音量 |
| --- | --- | --- | --- |
| 一 | 替陆迟束袖，避雨处回洞府。车行争帖转入交锋。 | [束袖](f-letter.wav) · [车行](f-cart.wav) · [守势](f-duel.wav) | [束袖](low-f-letter.wav) |
| 二 | 古修遗刻选听松，井室水声和《太古遗音》延续到试法阵。裴逐风擂台手动反击。 | [传法](s-inherit.wav) · [反击](s-ring-fight.wav) | [传法](low-s-inherit.wav) |
| 三 | 从火里救账页，折纸声后交锋鼓点让给《未竟手稿》，岸边水声仍在。 | [修改前](before-h-question.wav) · [修改后](h-question.wav) | [账页](low-h-question.wav) |
| 四 | 婉宁守图时用《一纸双痕》，循星影收念后接玉声。旧剑阵确认授招。 | [收念](h-stele.wav) · [授剑](h-oldBlade.wav) | [收念](low-h-stele.wav) |
| 五 | 拆旧帖后保留同一首《末笔向右》。回灯进入既有演出。定标关守势，天门查看后撤回。 | [旧帖改前](before-h-windLetter.wav) · [旧帖改后](h-windLetter.wav) · [送灯](h-crossing.wav) · [定标](h-mark-fight.wav) · [天门](h-beyond.wav) | [旧帖](low-h-windLetter.wav) |

[默认播放记录](tracks.json)和[低音量播放记录](low-tracks.json)中，live 为采样时仍在播放的文件与音量，played 是两次观察间开始播放的文件，含已经结束的短声。默认音乐、环境、音效为 45%、25%、35%，低音量为 14%、9%、12%。静音后等 450 毫秒，检查随后 800 毫秒内有录音数据且所有样本为零，再开声检查恢复。

## 复验入口

在项目根目录用 esbuild 将 [第一卷节点](first.ts) 和 [后续卷节点](../later-0101/routes.ts) 分别打包为 Node 脚本，执行时把同一临时目录作为第一个参数。也可以沿用此前生成的同名有效存档。启动 Vite，让 GAME_URL 指向游戏，OUT 指向临时目录。使用可加载 Playwright 和 ffmpeg-static 的环境，运行 `node docs/verification/sound-0101/listen.cjs`。LOW=1 使用低音量，MIX 指定录音子目录，额外参数可传表内场景的文件名去掉扩展名。

范围为代表节点的实际交互与混音回听。未连续整卷通关，未穷举分支、长时循环、声卡、实体音箱或 Steam 客户端。
