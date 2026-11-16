# 普通吐纳提示音

routine-cultivate 从本仓库自制 original-v1/cultivate.wav 派生，保留前0.85秒，20ms淡入、300ms淡出，RMS目标-29dBFS。不变速、不变调。
重建：tools/prepare-minor-advancement-audio.py。发布OGG由python-soundfile/libvorbis编码。用于普通advance/cultivate结果反馈，自动修炼沿用原有不逐月重复播放策略；没有改变突破或固本提示音。尚未完成人耳及设备听感验收。
