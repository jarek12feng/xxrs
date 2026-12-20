# 青玄行记 · 第二批剧情配乐

[87.2 秒连听](story-suite.mp3)收录十一首曲子的开头，每段八秒，溪边照影保留完整的 7.2 秒。试听片段做了音量平衡与淡出。下表链接指向游戏使用的完整 OGG。

## 从山门药庐到溪边照影

| 连听起点 | 曲名 | 时长 | 场景和乐句 |
|---|---|---:|---|
| 0:00 | [灯下辨青痕](../../../public/audio/emotion-v1/herb-lamplight.ogg) | 52.8 秒 | 温蘅在灯下验药。琴阮用三拍子对答，改选药草、归绳或护体时不打断。撤回药庐后重新听见炉边的乐句。 |
| 0:08 | [雾里三声](../../../public/audio/emotion-v1/bell-trail.ogg) | 55.2 秒 | 五拍的低弦托着错开的铃声。循绳、识草、听风和走岔路都能通往祠门。交锋接管配乐，受阻退到外阶后再听见铃声。 |
| 0:16 | [药篓下山](../../../public/audio/emotion-v1/basket-home.ogg) | 51.12 秒 | 救出药工才转入六八拍，筝笛接回陆迟与《长生》的乐句。留种或带药之后按玩家看到的求学场景选曲。 |
| 0:24 | [一溪春秋](../../../public/audio/original-v1/cinema-coming-of-age.ogg) | 7.2 秒 | 少年指尖点水前收住四个泛音，3.04 秒转秋时让笛子接唱。随男修炼气期跨过十八岁的演出播放，若同时筑基则跟随突破演出。 |

## 天门前的三条路

| 连听起点 | 曲名 | 时长 | 场景和乐句 |
|---|---|---:|---|
| 0:31.2 | [灯火在山下](../../../public/audio/original-v1/cinema-stay.ogg) | 25 秒 | 留界立传。低音号与弦乐拉开江景，山径显现后给三声脚步留出空间。 |
| 0:39.2 | [碑旁等水](../../../public/audio/nascent-endings-v1/bankside-lesson.ogg) | 60 秒 | 留界的归卷现场。琴先问，笛晚一拍应答。离开归卷继续巡游时恢复当地曲目。 |
| 0:47.2 | [未竟手稿](../../../public/audio/emotion-v1/last-manuscript.ogg) | 54 秒 | 叩门失手，择人授卷。阮声两下短拨之后留白，远处的笛声逐渐接近。 |
| 0:55.2 | [朱痕入卷](../../../public/audio/original-v1/cinema-teach.ogg) | 27 秒 | 把手稿交给弟子、药庄或藏院。人声渐退，琴声靠近，22.5 秒翻页后独奏收尾。保留演出后交接画面的静音。 |
| 1:03.2 | [卷边新墨](../../../public/audio/nascent-endings-v1/margin-answered.ogg) | 64 秒 | 看到后来人使用手稿的痕迹后，筝在低弦的停顿中补出半句，再由笛子接回《长生》。 |
| 1:11.2 | [一阶天外](../../../public/audio/nascent-endings-v1/far-shore.ogg) | 60 秒 | 沿用原有的踏过天门演出。天外落脚、选取信物直至目送归舟时，钟声、合唱和号角转入十二八拍，落岸才加入山风。 |
| 1:19.2 | [一舟归来](../../../public/audio/emotion-v1/sky-reply.ogg) | 57.6 秒 | 人间收到信物后，笛子倒唱陆迟的四个音，后半段弦乐接回标题曲。三件信物保留各自的触碰声。 |

场景曲按可见章节、救援结果、结局和见证状态选取。十八岁使用结算前后的实际年龄，天门重现使用修行模块的元婴阶段判定。没有给路线设定固定游玩时长。短片期间以当前镜头的时钟为准，跳过或结束后交还现场。指定的雨声、山风、风铃和动作音效保留。

## 重建与核对

在项目根目录用 Python 3.10、NumPy、SciPy 生成 44.1 kHz、双声道、16 位 PCM 母带。只处理这批清单内的文件，避免改动同目录的其他配乐和音效。

```powershell
foreach ($score in 'rescue_music','life_films','epilogue_music','legacy_letters') {
  py -3.10 -B "tools/score/$score.py"
  if ($LASTEXITCODE) { throw $score }
}
$tracks = Get-Content -Encoding utf8 -Raw docs/verification/story-music-2/tracks.json | ConvertFrom-Json
foreach ($track in $tracks) {
  $id = $track.id
  $dir = if (!$track.loop) { 'original-v1' } elseif ($id -in 'bankside-lesson','margin-answered','far-shore') { 'nascent-endings-v1' } else { 'emotion-v1' }
  $q = if ($track.loop) { 4 } else { 5 }
  & node_modules/ffmpeg-static/ffmpeg.exe -loglevel error -y -i "audio-masters/$dir/$id.wav" -map_metadata -1 -c:a libvorbis -q:a $q "public/audio/$dir/$id.ogg"
  if ($LASTEXITCODE) { throw $id }
}
```

[曲目清单](tracks.json)记录母带与发行文件的 SHA-256、时长、循环标志及 FFmpeg EBU R128 对发行音轨测得的综合响度和真峰值。接缝数据为左右声道中较大的首尾采样绝对差。Vorbis 重新封装时流序号可能改变，重新发行后须核对音频内容并更新清单。
