# 《天门有归舟》首个可玩段美术记录

2026-11-20。远景、归舟、梨园和阙行舟均为本次使用内置 ImageGen 按本作美术方向新生成；发布图使用本地 cwebp 转为 WebP，以场景为单位加载。图内没有写死地点标签、操作提示或角色状态。桌面画面检查见[梨园](pear-orchard.jpg)与[炉前操作](furnace-reading-720p.jpg)。

| 运行文件 | 构图与画面用途 | 制作 |
| --- | --- | --- |
| [returned-ship.webp](../../public/art/nascent-journey/returned-ship.webp) | 古渡黄昏倾搁的归舟，船首残刃、舷侧签押、尾舱和石埠分别落点。渡灯与远处测绘舟另行叠画，拔刃后停舟灭灯。 | 横图宽 1728 px，质量 85。|
| [cloud-forge.webp](../../public/art/nascent-journey/cloud-forge.webp) | 云外远观，人物在断桥前约占场景高度 12%，河谷、远帆、悬桥与炉体供尺度参照。接近断桥可进入炉前。 | 横图宽 1728 px，质量 85。|
| [forge-terrace.webp](../../public/art/nascent-journey/forge-terrace.webp) | 独立炉前承台近景，石台承接脚底、三层盘和炉脚能直接观察，元婴分念投在暗口一侧。 | 单列原提示见下方“炉前承台”。 |
| [pear-orchard.webp](../../public/art/nascent-journey/pear-orchard.webp) | 药乡老根接新枝，返乡路、露在坡外的根和枝桩分别可见。 | 横图宽 1536 px，质量 82。 |
| [que-xingzhou.webp](../../public/art/nascent-journey/que-xingzhou.webp) | 阙行舟手持残图，面向炉前来人，合盘后登场。 | 透明全身像，高 520 px，质量 84。 |

角色本体与神念均取当前存档角色的元婴衣冠。本体用已有行走、护持与收功姿态，神念用较小尺寸、轻描边与返识线和本体形成区分。画面效果由已结算事实驱动，云流、航行与泄火使用 CSS 动画。系统减弱动态时保留静态的炉盘亮纹、神念位置和岸灯状态，页面隐藏时停止场景动画。

## 古渡归舟

原始生成文件 exec-d3c242fa-3f98-42cb-9f06-bd1628b55aaa.png。

> Widescreen 16:9 2048x1152 richly painted Chinese ink and mineral-pigment xianxia landscape, game environment plate, ancient Chinese river ferry at blue dusk after a tidal storm. A strange old wooden seagoing junk has fallen back from the heavens and run aground just beside the walkable left foreground stone landing. Commanding, weathered, salt-whitened dark timber hull across the middle and right; central deck exposed on diagonal, low helm, broken Chinese mast, broken old blade wedged into a casting groove near prow. Stern at right, prow almost touches near quay at center-left. Small gangplank connects left foreground to amidships. Across vast quiet water on the upper left are five tiny Chinese pier structures and a few poles among misty mountains, distant human scale. Blank dark unlit lantern housings only; all lamps off, no flames or bright objects. Restrained luminous bluish slate, dull amber timber and deep green moss, dusk sky still bright enough to inspect the wood. Chinese shanshui perspective, original painted environments for an RPG. No people, no UI, no writing or lettering, no typography, no outer frame, no western naval vessel, cannons, torn European sails, no sci-fi, no colorful magic, no glossy 3-D. No landlocked courtyard. Camera from across the quay looking at the ship, player character added later.

## 云外远景

原始生成文件 exec-1f1ed4f4-7573-4e5f-b9f1-d4a4b7969aac.png。

> Use case: stylized-concept. Asset: widescreen 2048×1152 landscape background for a 2D Chinese xianxia role-playing game. Paint an awe-inspiring ancient celestial sword casting furnace high above the sea of clouds over a Chinese mountain range, 'cloud beyond the world'. Muted ink-wash game art with mineral blue-green, patinated bronze, slight thin amber glow, damp charcoal outlines, detailed Chinese landscape gouache rather than cartoon or shiny 3D. Composition: a weathered stone platform at bottom (walkable ledge, enough footing left through center), open vista and immense distant sea of cloud on left half, extremely tiny ancient Chinese boats and river far below through break in cloud, towering blue mountain spires diminishing in haze. The commanding main silhouette at x=65% is an enormous traditional three-legged Chinese bronze tripod casting furnace (Ding) with three concentric ritual rotating discs, bronze casting channels and red-gold embers inside, mounted on a narrow mountaintop; feet and inclined iron wedge at x=56%, y=72%, middle disc at x=65%,y=48%, mouth at x=70%,y=34%. Arched stone bridge spans a vast gulf from the left foreground to the base on the right. No people, text, graphic symbols, writing, watermark, HUD, interface, decorative frame, cutaway diagram, western towers or science-fiction mechanisms. Strong painterly Chinese mountain atmospheric depth. Readable distinct silhouette of furnace rim against cool sky. Do not paint circular magical HUD motifs. Wide 16:9 composition, lit by late afternoon storm clearing, allow enough light to see platform and background.

## 药乡梨园

原始生成文件 exec-beafc14c-9ba2-4a6e-8f52-e0fd9fe0706d.png。

> Use case: stylized-concept. Asset type 16:9 wide 2048x1152 game environment background. Chinese xianxia RPG hand-painted mineral pigment, ink and gouache on subtly textured paper, muted jade-gray and warm ivory, detailed realistic shanshui brushwork. A quiet riverside pear orchard in a small Chinese medicinal mountain village at early morning, reached years after an ancient navigator's letter was written. In middle right at x=62%, an exceptionally old low leaning pear tree has visible graft join and exposed surviving roots against an aged stone terrace; one sawn branch stub naturally shows rings. Some white pear blossoms and a few small fresh leaves, pale flowering branches silhouette before distant blue rolling hills. Low wooden village courtyard and bamboo gate at left, small earthen irrigation channel winding from left to tree roots, empty stone footpath across lower foreground with clear human-scale space. Keep natural and humble. No people, no magical aurora, no glowing symbols, no giant bonsai, no lettering, labels, text, frames or interface. Landscape strong, sparse composition with substantial breathing room. Warm late morning light, feeling of somewhere beloved by someone who never made it back.

## 阙行舟

原始生成文件 exec-44200b82-5501-4f05-b41d-1a0e5908b510.png。调用设置 transparent_background 为 true，导出后核查了透明通道和人物朝向。

> Transparent background, single standalone full-body small sprite character for a Chinese xianxia painterly video game. One elderly tall Chinese male traveler-cultivator in layered well-used muted umber-gray Daoist robes, narrow long grey beard, neatly tied white hair high in a worn cloth guan, sturdy dark shoes, lined resolute brow, quietly determined and tired, modest leather bag. He stands at three-quarter angle facing left, holds an unfurled worn half-map on paper in one hand at waist height, other hand patiently offered toward an unseen interlocutor on the left. No staff, no weapon, no fire, no surrounding environment, no text, no other characters. Natural proportions, realistic softly inked hand-painted Chinese game cutout, not cartoon or anime, full body including foot soles, both sleeves completely visible. Soft cool daylight from above-left, restrained tones, subtly warm map. Center single figure, transparent negative space. Must be a true transparent cutout, no painted backdrop, grain rectangle, decorative frame, watermark, or white floor.

## 炉前承台

[炉前承台近景](../../public/art/nascent-journey/forge-terrace.webp)与云外远景配对使用。抵达时先见长桥与河谷，玩家走近炉台后，再将镜头切到可转动外盘和收念的承台。

使用内置 imagegen 生成 exec-31a7f529-23f3-4e5e-98c9-646334298c12.png，以 WebP 导出。提示词原文如下。

> 16:9 widescreen game environment, Chinese xianxia painterly landscape background for an interactive desktop game. The Cloud Celestial Forge, a colossal ancient Chinese bronze ding casting furnace, three stacked annular bronze casting collars around the vessel, ancient seal-patterned bronze, dim ember seams. At center right the gigantic furnace rests on heavy carved feet, masonry platform suspended above a sea of clouds; a narrow broken stone bridge at left recedes over the cloud sea toward its base. Very distant Chinese mountain ranges and a winding river visible far below through breaks in cloud. Elevated mythic sense of human realm scale, layered blue-green ink-wash and richly detailed digitally painted game illustration, weathered stone and warm copper, early sun. Frame with ample empty walkable foreground platform along lower third, readable feet and luminous molten pattern. No people, no UI, no lettering, no border. Horizon and distant mountains distinct. Not an industrial machine.
