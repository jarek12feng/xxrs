# 云门一瞥

新角色第一次保存成功后播放，25 秒。渡口在下层准备，片尾淡出后可直接选药包。读档、继续游戏及系统开启减少动态效果时直接进场。减少动态效果时在建角页保留原文。动画不发送玩法命令，也不标记存档。

## 镜头与声音

| 秒 | 镜头 | 实现 |
| --- | --- | --- |
| 0–4.15 | 药舟过江 | 江面、航迹、倒影、舟身与少年、前后雾层分开绘制 |
| 4.15–8.45 | 红绳 | 少年低头系药包，雾过船头，少年抬眼 |
| 8.45–11.9 | 云开 | 雾层左右散开，露出门前人 |
| 11.9–15.65 | 回望 | 回眸近景切向江边灯火 |
| 15.65–18.65 | 入门 | 两步入云，钟声起 |
| 18.65–21.45 | 人去 | 石阶上留下两道泥印 |
| 21.45–25 | 靠岸 | 回到少年，随靠岸声淡入实际渡口 |

[原曲生成脚本](../../tools/render-cloud-prologue.mjs)使用合成拨弦、持续音和钟声。需要 Node 及带 libvorbis 的 ffmpeg，可通过环境变量 FFMPEG 指定可执行文件。配乐沿用本地播放器，水岸环境及离岸、衣料、水滴、石响、脚步与靠岸提示沿用现有音频库。静音时画面仍独立成立。

## 分层素材

内置 ImageGen 生成六张底图与透明图集，使用 Sharp 以 WebP 质量 91、effort 5 转码，保持原尺寸和透明通道。参考图以 public/art/ 为根目录，扩展名均为 .webp。人物按图集切换姿态。镜头、合成、光晕、雾、浮光与水面倒影见 [paint.ts](../../src/cloud-prologue/paint.ts)。

### [江面与岸灯](../../public/art/cloud-prologue/river.webp)

不透明，参考图为 scene2d/creation-cloud-gate。

> Use case: illustration-story. Paint a cinematic 16:9 landscape background plate for a high-end Chinese xianxia game. Reference 1 for art style and palette ONLY. Wide establishing shot, just above the surface of a vast tranquil river in Chinese mountain country in the blue hour before sunrise. Entire LOWER 40% is unobstructed deep blue-green water with delicate horizontal shimmering ripples and silver and amber reflections. In the distance on the RIGHT shore at the waterline, a single tiny ancient Chinese riverside cottage with one warmly glowing orange window. Several layers of monumental steep Chinese mountains with ancient pines and billowing fog curl around the distant pale opening of the river valley, large dark silhouetted cliffs on left, high luminous misty clouds parting upper right suggesting something beyond. Luminous pearly cool cyan light against deep indigo shadows, delicate textured brushwork and Chinese ink sensibility with realistic cinematic scale. The center and left water must be empty for animation. No boat, no human, no gate, no text, no graphic border. Full bleed horizontal 16:9.

### [云门石阶](../../public/art/cloud-prologue/gate.webp)

不透明，参考图为 scene2d/creation-cloud-gate。

> Use case: illustration-story. Paint a spectacular cinematic 16:9 landscape plate for a Chinese xianxia game. Image 1 is art direction and gate design reference. A MUCH CLOSER, perfectly centered frontal view of that very same gigantic ancient Chinese stone doorframe high above a luminous sea of clouds. Two massive rectangular carved weathered grey stone pillars with a thick single straight broad carved lintel and a round Chinese medallion matching the reference, no roof. The top of the gate is at 11% height in frame. An empty wide ancient wet stone staircase rises out of the bottom center foreground, converging on a broad flat threshold at 63% height, leading straight into the EMPTY gateway, ready to composite an actor. Beyond the opening is infinite bright ivory morning sunlight, incredibly luminous, golden on the edges of the blue white clouds. Majestic jagged peaks in deep blue green shadows on both sides rising out of cloud sea, a windswept Chinese pine overhangs from far left; streaming shafts of light, tiny dew highlights on the steps. Sublime and mysterious, painterly realism, exquisite Chinese fantasy matte painting with restrained ink textures. No lake, boat, houses, people or silhouettes at all, no text, no writing. Full bleed wide 16:9.

### [系绳与抬头](../../public/art/cloud-prologue/boy.webp)

透明，参考图为 hero-v2/qi-idle、initiation/ferry-herb-pouch。

> Use case: illustration-story. Create a landscape transparent PNG character animation sheet for a beautiful Chinese fantasy game movie with TWO separated full seated poses of the SAME boy, side by side with generous clear gap and no overlap. Transparent background, no floor or scenery. Use image 1 for the exact 16-year-old Chinese boy appearance, hair, sage green sleeveless vest and cream ancient Chinese robes (omit sword); image 2 for his beige cloth medicine parcel tied with red string. Both figures face RIGHT in clear side profile seated on the ground with folded legs, identical sizes and identical bodies. LEFT half: he bends his head DOWN, eyes lowered as he carefully tightens the red cord on the parcel in his lap with both hands. RIGHT half: SAME seated pose and parcel still held on his lap but his head has lifted to gaze UP towards the upper right in quiet awe, soft bright gold rim light on his face. In both his black long hair in high half-up topknot, loose hair and thin hair ribbon blow toward LEFT. Cool dark teal shadow and warm radiant sunrise rim light from upper right on both poses. Meticulous, cinematic realistic painterly Chinese illustration with expressive fine faces and textured linen, elegant anatomy and detailed hands, like a prestige animated film. Both fully in frame, centered in their own half, no lettering, no furniture, no boat, no surroundings, no shadow on ground. True transparent cutouts.

### [回望与入门](../../public/art/cloud-prologue/traveler.webp)

透明，参考图为 无。

> Use case: illustration-story. Create a true transparent wide horizontal PNG animation sprite sheet of ONE ancient Chinese immortal traveler in FOUR sequential poses, arranged in one horizontal row, each pose centered in its own equal-width quarter, all full-length same height with perfectly aligned feet, generous transparent space BETWEEN the four figures, absolutely no overlap, no scenery, no cast shadows. Character is an elegant solitary tall adult male Taoist wanderer in flowing dark indigo and pale silver ancient Chinese hanfu robes with a dark belt, long black hair in high topknot with narrow loose ribbon, no weapons, no props. He is seen FROM BEHIND stepping away from us towards a luminous sunrise, backlit almost a dark silhouette, glowing golden rim light outlining folds of his robe, fine brushwork painterly cinematic Chinese xianxia realistic illustration. Frame 1 (far left): body still facing away but turning head and upper body to glance back over left shoulder, nose in profile. Frame 2: now facing directly away, standing still, symmetrical rear view. Frame 3: walking directly away in rear view, right foot raised, fabric billowing. Frame 4: walking directly away, left foot raised, fabric billowing. Natural and elegant proportions. All four figures isolated, don't crop any part, ensure a generous gap and a transparent background. No text or numbers. 3:1 horizontal composition.

### [石阶泥印](../../public/art/cloud-prologue/prints.webp)

不透明，参考图为 cloud-prologue/gate。

> Use case: illustration-story. Cinematic 16:9 widescreen insert shot for a prestige Chinese xianxia game, from image 1 (the same ancient Chinese heavenly gate) edit the framing to an intimate macro shot. Camera looking diagonally DOWN at the LAST WET GREY STONE STEP on top of the stairs between the two massive gate pillars. The main subject is exactly TWO distinct dark earthy muddy shoe impressions on the stone landing in center, slightly staggered and nearly parallel pointing away from us toward the light, left one a bit closer to camera. The impressions of thin traditional ancient Chinese cloth shoes have rounded toes, flat elongated single undivided soles, textured caked wet earth with some scattered crumbs of ochre dirt, absolutely NO modern boot tread, NO bare toes, no actual shoes. These are flat muddy marks someone left behind after vanishing. There are NO other footprints. Make the two large, expressive, unmistakeable, sharp and personal. Grazing radiant golden sunlight glints across the wet grey slate surface, blue shadows, a hint of distant blurred golden clouds over the edge at the very top and bases of carved stone pillars near the top corners, very shallow cinematic depth of field, realistic sumptuous painterly brushwork matching reference. No humans, no hands or feet, no text, no border, wide composition.

### [乌篷药舟](../../public/art/cloud-prologue/boat.webp)

透明，参考图为 initiation/herb-ferry-arrival。

> Use case: background-extraction. Repaint ONLY the little riverboat from the left side of this reference as a single isolated transparent-background cutout sprite for a 2.5D Chinese game. Very wide, aspect 3:1 landscape. Exact side profile with a LITTLE VIEW DOWN onto the deck. Bow at RIGHT. Long low ancient Chinese wooden medicine sampan with curved upturned prow at right. A half-cylinder woven bamboo canopy over the LEFT third of the hull, small bundles of cloth medicine bales under the canopy, one lit small amber lantern hanging outside the canopy. Keep the ENTIRE RIGHT HALF empty open flat wooden deck visible for compositing a seated character, no poles in front, no cargo there. Weathered detailed hand-painted timber, muted cool blue shadows of dawn, thin warm golden edge light from the right. Cinematic painterly realism. Show entire boat centered with small transparent margin all around, clean flat waterline at bottom, NO people, NO river, NO splashes, NO shadows, no pier, no sky, no mountains, NO mast or sail, no text. True transparent alpha background.
