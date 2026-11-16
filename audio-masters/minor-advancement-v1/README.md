# 小境界短音效

由仓库自制 original-v1 的 cultivate / upgrade / discovery 母带派生。
`python3 tools/prepare-minor-advancement-audio.py` 重建裁剪、淡入淡出、音量归一的 WAV；不变速、不变调。
发布文件为 OGG/Vorbis。本次使用隔离临时目录中的 python-soundfile 0.14 / libsndfile 编码，无项目依赖变更；后续亦可用 tools/compress-audio.mjs 编码。

聚气1.12秒，破境1.45秒（原母带0.45秒处起），数值落定0.32秒。三段以UI同一帧进度触发；释放音峰值限制-9dBFS，聚气/落定目标RMS -27dBFS。仅为工程电平和时序校准，未完成实际听觉验收。
