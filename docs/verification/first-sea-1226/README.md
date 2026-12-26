# 初见外海

[穿云见海 · 15 秒配乐预览](ocean.mp4)使用游戏 Canvas 在男主丹元护体路线逐帧绘制，导出 1280×720、30 帧每秒的 H.264 视频。按游戏时间点另混配乐和两处音效，未录制玩家控件、最后与石台场景的叠化或设备音量。

![云开见海与转过礁背](arrival.webp)

## 从云壁到古渡

- 保留丹元护体与云隙石阶两种上山方式。[《沧海无涯 · 穿越云壁》](../../../public/audio/grand-v2/cinema-grand-ocean.ogg)在约 6 秒处由急转缓，9.1 秒和 12.1 秒有两次起音。第一次看见海面与群岛，第二次看见帆影。移除原先海面上叠加的唤醒声和解缆声，解缆留在实际乘船时。
- 云外石台可以停留勘路。玩家选择启航后，在原有 8 秒行船中由侧面切到船头，掠过近礁，看见古渡泊船。末段行舟乐减弱，海浪与系缆声接近。用同一个行旅时钟控制镜头、起伏与声音。
- Chrome 桌面男主存档实走穿云、步入石台、航行与步入古渡。自然播放时观察到演出专曲连续走过两个起音，进入石台后交还常规外海曲与浪声。云隙石阶另用画布截帧和自动测试复核。时序以乐曲播放位置为参考，未做扬声器延迟或真人感受验收。
- 首航取景使用启航前的外海记录及续航状态，归山后再出海走普通镜头。相识、返航和消耗都沿用原规则。测试包含未相识就折返的路线、暂停、跳过和重绘。

## 美术

保留原来的[云壁](../../../public/art/horizon-cinema/wall.webp)、[群岛](../../../public/art/horizon-cinema/archipelago.webp)、[海船](../../../public/art/horizon-cinema/ship.webp)和[古渡](../../../public/art/outer-sea/ferry.webp)。以下为内置 image_gen 生成的两张透明前景及提示词。

### [船头](../../../public/art/wayfaring/first-prow.webp)

Create one transparent foreground sprite for an elegant Chinese xianxia game. This is a new camera angle on ONLY the very front of the wooden sailing boat pictured in reference 1, to composite over the coastal scene in reference 2. A true FIRST PERSON view from a passenger standing on the open forward deck facing STRAIGHT FORWARD over the short pointed bow, seeing the TOP of the deck and the INNER surfaces of both gunwales converging at a slightly raised central tip. Looking down a little toward the bow. An inverted V silhouette, wide across the entire bottom, pointed end away from viewer at top center. Extremely wide low profile, widescreen 3:1 composition. Camera on centerline. A few sun-faded brown timber deck planks with glints of moisture, dark hand-hewn wood grain, weathered pegs and graceful rails, two squat mooring posts and a single short coil of ochre hemp rope casually arranged to the right. Luminous restrained light from upper right. Match painterly brushwork, fine details and realistic perspective of artwork 2. A game foreground overlay to sit flush with bottom of frame, no surrounding imagery. Open clean silhouette above the bow on TRANSPARENT alpha. No exterior hull view, no side view, no round stern, no cabin, no sails, no lanterns, no mast, no humans, no birds, no island, no water, no waves, no background, no sky. No letters or watermark.

### [礁背](../../../public/art/wayfaring/first-reef.webp)

A standalone isolated game scenery cutout on TRANSPARENT alpha, horizontal 3:2 composition. Paint a single close craggy coastal reef outcrop with a few white breaking waves around its base, new foreground asset matching the painterly Chinese travel landscape reference. Viewed straight across the water from a small sailing vessel about to round this promontory. It's the tip of a ridge running in from the left, tallest at left and descending in three very irregular jagged steps to an isolated sharp rock tooth at far right, low in the water. The ridge sits directly on the sea, flat nearly horizontal waterline with minimal foam. A wind-bent, sculptural coastal pine leaning to right on the tallest crag, wild grass clumps, gritty dark wet faceted blue-grey basalt with warm golden side highlights from upper right and shadow. Restrained detail, realistic sea-level perspective, silhouette should feel like a huge coastal landmark with a patch of salt spray. Leftmost edge can be cropped but leave some transparent margin at right, above and below. No background! No scenery behind it, no full sea plane (only sparse streaks of blue-green spray, ripples and white foam where the rocks emerge), no sky, no shores, no dock, no buildings, no boats, no text, no people.
