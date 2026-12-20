# 青玄行记 · 第一批剧情配乐

[88 秒连听](story-suite.mp3)每段选取发行音轨的前八秒，依次为陆迟四曲、雾海三段、苏婉宁三曲与药乡一曲。片段单独做了音量平衡和收尾。游戏使用完整曲目，剧情曲可在阅读时循环，视频曲随演出结束或跳过释放。

| 连听 | 曲名与完整音轨 | 长度 | 进入与退出 |
|---|---|---|---|
| 0:00 | [墨未干](../../../public/audio/emotion-v1/ferry-letter.ogg) | 54 秒 | 渡口托信。短促拨弦接笛声，陆迟的四音下行第一次出现。 |
| 0:08 | [末笔向右](../../../public/audio/emotion-v1/crooked-stroke.ogg) | 60 秒 | 灯下家书。琴音之间留出停顿，分丹时仅在有同行经历的旧信回忆中重现。 |
| 0:16 | [添一炉炭](../../../public/audio/emotion-v1/winter-tea.ogg) | 48 秒 | 雪夜来访。低声部先唱，笛子接话。保留雪线补囊现场原有的选曲关联。 |
| 0:24 | [解缆](../../../public/audio/emotion-v1/green-stone.ogg) | 51.2 秒 | 青石赴约。三、三、二的桨声节奏，进入石阵或留下后退出。 |
| 0:32 | [雾中来信 · 封泥](../../../public/audio/emotion-v1/mist-letter.ogg) | 42 秒 | 来信。琴声只问三音，接受后恢复行路曲。 |
| 0:40 | [雾中来信 · 废驿](../../../public/audio/emotion-v1/mist-station.ogg) | 42 秒 | 查驿与解信。石磬在两侧应答，回声阵仍用原曲。 |
| 0:48 | [雾中来信 · 灯下旧册](../../../public/audio/emotion-v1/mist-lamp.ogg) | 42 秒 | 石室。人声与笛子补齐末音，读完回坊后恢复归家曲。 |
| 0:56 | [故人来](../../../public/audio/emotion-v1/long-reunion.ogg) | 48 秒 | 苏婉宁赴约。筑基重逢跟随当前成果页，金丹古渡跟随新见面问候，离开后回到现场。 |
| 1:04 | [江灯相依](../../../public/audio/original-v1/cinema-vow-su.ogg) | 25 秒 | 江灯结契。9.4 秒交换信物之后，苏婉宁的上行乐句由两人合奏。 |
| 1:12 | [一程山水](../../../public/audio/original-v1/cinema-farewell-su.ogg) | 9 秒 | 苏婉宁分别。筑基送行和金丹侧堤分别共用倒序乐句，第二步之后留一根琴弦。 |
| 1:20 | [老根新枝](../../../public/audio/original-v1/cinema-return.ogg) | 9 秒 | 药乡梨园。家书音型降八度，5.3 秒水滴前后接回标题曲《长生》。 |

## 制作与检查

九首主题，雾海一曲有三种配器。十一份 44.1 kHz 双声道 16 位 WAV 存在 `audio-masters` 中，游戏按场景读取 OGG。配乐不持续铺合成气声，现场的雨声、水声、风声及动作音效照常播放。原有另一条结契和告别音轨没有替换。

在项目根目录运行下列命令。需要 Python 3.10、NumPy、SciPy 和带 libvorbis 的 FFmpeg。只重编码本批涉及的三首短曲，以免影响同目录的旧音频。

```powershell
py -3.10 -B tools/score/home_letter.py
py -3.10 -B tools/score/story_scenes.py
py -3.10 -B tools/score/story_films.py
node tools/compress-audio.mjs emotion-v1
foreach ($id in 'cinema-vow-su','cinema-farewell-su','cinema-return') {
  & node_modules/ffmpeg-static/ffmpeg.exe -loglevel error -y -i "audio-masters/original-v1/$id.wav" -map_metadata -1 -c:a libvorbis -q:a 5 "public/audio/original-v1/$id.ogg"
}
```

曲目复核数据见 [tracks.json](tracks.json)。`lufs` 与 `truePeak` 取自 FFmpeg 的 EBU R128 分析，后者单位为 dBTP。`seam` 和 `oggSeam` 分别为母带、解码后左右声道首尾采样之差的绝对值上限。重新制作时同步更新测量值和母带 SHA-256。
