# 首次筑基与结丹的分层演出

`prepareRealm` 只读入当前镜头组和对应性别的角色。画布为 1600 × 900，每次调用按绝对秒数取景。播放、跳过、音效与回执交给外层。所有镜头只表现已发生的结果。

| 段落 | 秒 | 画面 |
| --- | --- | --- |
| 筑基 | 0–4 | 石室内打坐，细尘卷起 |
| | 4–7.6 | 从谷中回望山亭，灵气收束 |
| | 7.6–12.7 | 气流在衣袖前后回旋，玉莲台凝实，10.7 秒道基定，男主换上筑基衣冠 |
| | 12.7–18 | 石门在门框内分开，视线穿出石室，露出青嶂索桥 |
| 结丹 | 0–3.5 | 蜡烛随风倾焰 |
| | 3.5–7.5 | 云心与外层积云以不同角速度旋转 |
| | 7.5–11.1 | 金气由外而内收拢成丹 |
| | 11.1–16.4 | 丹内山河映现，13.7 秒金光贯云 |
| | 16.4–20 | 前后云层分开，男主凌空望向云壁 |

男主筑基前按突破回执中的 `beforeSeated` 选用少年或成年炼气坐姿。打坐立绘使用 `public/art/hero-life/` 的 384 × 512 画布，按第 506 行衣摆对齐座面。结丹后与穿越云壁出海时共用行旅的金丹侧身飞行立绘。女角沿用 `public/art/characters/hero-female-meditate.webp`。玉台与丹中山河是内景意象。两者均不作为物品发放。

## 内置 ImageGen 提示词

前五张参考 [云门原图](../../public/art/scene2d/creation-cloud-gate.webp) 的笔触和用色，生成尺寸均为 1672 × 941。末两张分别为 2172 × 724、1254 × 1254 的独立透明层。Sharp 以原尺寸转为 WebP，质量 91，effort 5，保留透明通道。

### [chamber.webp](../../public/art/realm-cinema/chamber.webp)

> Use case: illustration-story. Reference for painting style only. Full bleed widescreen 16:9 cinematic background plate, high detail original xianxia game art, painterly realism with restrained Chinese ink textures. Wide inside an ancient Chinese Daoist mountain meditation chamber, looking straight at a huge CLOSED stone double door in the center of the rear wall, perfectly symmetrical with a single vertical hairline dividing it exactly in half. Ceiling cropped out. Cloud relief carvings and a beautiful large circular stone medallion split across the two doors. Door is flat and its base is at 63% of the frame. The ENTIRE bottom third is uninterrupted smooth blue-grey stone flagstone floor bathed in reflected light, leave room for a separate actor. Bronze standing oil lanterns at the far edges and Chinese openwork windows to each side cast slanting bright ivory god rays and ocher patches on the floor. Airy and beautifully luminous. No cushions, no people, no loose objects on the floor. No text, no frame, no UI.

### [ridge.webp](../../public/art/realm-cinema/ridge.webp)

> Use case: illustration-story. Reference for painting style only. Full bleed widescreen 16:9 cinematic background plate, high detail original xianxia game art, painterly realism with restrained Chinese ink textures. A breathtaking vast landscape in the high green mountains of ancient China at sunrise. A soaring emerald spire of white granite springs from the sea of milky fog just right of center, ribbons of a footpath and a tiny Chinese pavilion upon it. A precarious ancient suspended plank bridge connects from the left cliff halfway up. To the right multiple waterfalls disappear into a deep green gorge of soft mist. A brilliant sunlit opening between distant peaks at top center. Warm rimlit pines, rich verdigris intervening shadows. No foreground, an aerial view into a profound airy expanse. No gates, no people. No text, no frame, no UI.

### [storm.webp](../../public/art/realm-cinema/storm.webp)

> Use case: illustration-story. Reference for painting style only. Full bleed widescreen 16:9 cinematic background plate, high detail original xianxia game art, painterly realism with restrained Chinese ink textures. An absolutely immense spiraling vortex of heavy billowing blue-grey and midnight indigo storm clouds, seen from directly underneath looking straight up. Swirling toward a perfectly ROUND eye of dazzling molten gold and ivory in the EXACT center, glowing like the iris of a dragon looking down. Sculptural cumulonimbus thunderheads in circular sweeping motion, threads of gold shining through contours of all clouds. Extreme chiaroscuro, moody and mysterious. Sky ONLY fill all four edges with clouds. No mountains, no people, no actual eyes, no lightning. No text, no frame, no UI.

### [wall.webp](../../public/art/realm-cinema/wall.webp)

> Use case: illustration-story. Reference for painting style only. Full bleed widescreen 16:9 cinematic background plate, high detail original xianxia game art, painterly realism with restrained Chinese ink textures. An epic aerial panorama above the clouds at dawn. The breathtaking climax of a Chinese fantasy film. At the horizon, a distinct VERTICAL WALL made of towering, glowing and billowing golden clouds extends to infinity LEFT TO RIGHT, like a colossal long curling wave or a gigantic cloud waterfall blocking the way forward to the heavens. Tiny distant steep mountains above vapor sea for scale. Sunbeams streaming through one cleft of that cloud wall at the center. Deep indigo shadows and luminous honey and cream light, warm peach cloud edges. A deep atmospheric expanse, in the extreme foreground dark mountain contours with thin windblown pines at the bottom left. No gates, no people, no buildings, no ocean water. No text, no frame, no UI.

### [wick.webp](../../public/art/realm-cinema/wick.webp)

> Use case: illustration-story. Reference for painting style only. Full bleed widescreen 16:9 cinematic background plate, high detail original xianxia game art, painterly realism with restrained Chinese ink textures. Extreme close-up of a single thick, half-melted red cinnabar wax candle in an ancient Chinese bronze candlestick on a dark wooden table. The candle is UNLIT, with only one short upright black wick, its tip halfway up the image, at a third from the LEFT, leave plenty of space above it for an animated flame. Strong golden light on melting red wax contrasted against the very defocused luminous blue background of the meditation cave with Chinese lattice window highlights. Extremely shallow depth of field, exquisite cinematic shot. No other candles or flames, no smoke, no people. No text, no frame, no UI.

### [jade.webp](../../public/art/realm-cinema/jade.webp)

> Use case: stylized-concept. Isolated Chinese xianxia game cutout. A single floating circular plinth of translucent celadon jade and ancient bronze in the shape of an open Chinese lotus, broad, shallow, empty upper surface to sit a cross-legged meditating human on, delicate lotus petals along the edge glowing in pale turquoise and delicate fine gold veins, subtle Chinese engraved cloud pattern around the rim. Strict front view with 12 degree angle down to see a narrow ellipse of the flat top. Symmetrical. Very wide flat panorama, width 3 times its height. Fully transparent background. Single isolated complete object properly centered with slight padding, no casting shadows, no floor, no humans, no backgrounds, no letters. High end painterly realism, classical Chinese sensibility.

### [sun.webp](../../public/art/realm-cinema/sun.webp)

> Use case: stylized-concept. Isolated Chinese xianxia game cutout. A single intensely incandescent spherical GOLDEN CORE of a Daoist cultivator. Perfect round sphere of molten gold with tiny detailed mountainous landscapes and swirls of bright glowing cloud filigree inside, a small white star burning at its very center. Dark amber and rich orange gold contours. Exquisitely painterly. No jewelry, no stand, no metal bands, no floating particles, no halos or rays outside the sphere. Square framing. Fully transparent background. Single isolated complete object properly centered with slight padding, no casting shadows, no floor, no humans, no backgrounds, no letters. High end painterly realism, classical Chinese sensibility.
