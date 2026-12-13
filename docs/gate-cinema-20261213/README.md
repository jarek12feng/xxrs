# 天门重现与人界三种结局

2026-12-13 · [画面入口](../../src/gate-cinema/paint.ts) · [定向测试](../../tests/gate-cinema-paint.test.ts)

## 分镜

| 篇章 | 起止秒 | 画面 |
| --- | --- | --- |
| 天门重现 | 0–4.5 | 江心药舟顺流，船灯、船尾水纹和倒影随波，云从水面掠来 |
| | 4.5–20 | 云向两边分开，见自己走上石阶。14.6 秒后人在门前站定 |
| 留界立传 | 0–5.5 | 从门前推近，回头，云合 |
| | 5.5–11.5 | 望向下游那一户灯火 |
| | 11.5–25 | 日照江谷，松下石径上落叶翻转。约 16 秒起沿山路走下 |
| 灯下传法 | 0–10.5 | 云合，回到人间的灯下，桌上的油灯照着摊开的书页 |
| | 10.5–17 | 左页是药舟与江水，右页见云门，朱线从门内折回石阶 |
| | 17–27 | 递出手稿，来人伸掌。两手同托后，书随接卷人收回 |
| 踏过天门 | 0–9.85 | 镜头推近，主角回首 |
| | 9.85–14.7 | 江上药舟向岸边一户灯火驶去 |
| | 14.7–23.5 | 转回门前，迈入云光 |
| | 23.5–30 | 石阶上两道湿泥印，28 秒水滴生涟漪 |

## 取材与边界

开篇的[云门、江水、药舟、泥印](../cloud-prologue-20261213/README.md)保留同一构图与纹理。远近云层沿用[穿云见海](../horizon-cinema-20261213/README.md)的云片及绘制函数。传法的夜景取自[印坊](../../public/art/companionship/print-workshop.webp)，只借灯下书桌作近景。主角的两套元婴衣装分别参考[男主](../../public/art/hero-v2/nascent-idle.webp)和[女主](../../public/art/characters/hero-female.webp)。

三条分支第一帧都接天门重现的同一帧。留界仍可在人间巡游。传法兼容主动退回、叩门失手两种经历。递卷仅见手袖，具体收卷人和经过以[结局记录](../../src/nascent-journey/ending-legacy.ts)为准。只有飞升跨出天门，镜头停在人间的石阶，未替玩家完成天外登岸或寄信。演出不判断结局，不推进时间，不读写游戏状态。

画面按 1600 × 900 设计，支持按秒定位，以透明分层、角色有限姿势帧、景深位移和程序水光合成。加载时只读取当前分支和当前角色所需的图。新图共六张，约 2.73 MiB。人物为回望、站定、左右脚交替四姿，传法为三层托接，未制作逐帧手指和连续布料模拟。

五项定向测试覆盖男女主分支衔接、资源按需加载、步态变化、交卷双手及飞升泥印。使用本机原生 Canvas 对四场进行抽帧，复核后修正了递卷时袖口下缘的裁切和门前步点。本项检查未覆盖实机播放帧率、音画同步与存档触发。

## 新素材与最终提示词

使用内置 imagegen。原图保留在本机生成目录，发布素材采用 WebP，质量 88，透明层质量 91。人物图集每格 543 × 724，托接图集由上至下为交卷手、书和收卷手。初版女主衣缘有白晕，最终参考男主的透明底重出。

### [男主四姿](../../public/art/gate-cinema/male.webp)

透明，按顺序参考 `hero-v2/nascent-idle.webp`。

> Use case: illustration-story. Create a clean TRANSPARENT background animation sprite sheet of the adult Chinese male cultivator from the reference image, same face, hair, white ivory wide sleeves with exquisite dark indigo and silver cloud trim, dark indigo belt and boots, same long hair half-up in topknot. Show FOUR successive full-length poses of this ONE person, a single wide horizontal row on transparency, each isolated with clear space from the others, no overlap, head and boots fully inside frame. One pose centered in each equal quarter; feet on same baseline. REAR VIEW in all four, facing away from viewer, stepping towards a sunlit mountain. FIRST frame only turns head and shoulders to look back over the RIGHT shoulder, visible beautiful face in three-quarter profile. SECOND standing still directly facing away from the viewer. THIRD taking a long step forward AWAY from us, natural separation BOTH FEET visible, left foot forward, right heel raised exposing sole. FOURTH opposite passing pose, stepping AWAY with right foot forward, left heel lifted, hems flutter. Lightest of breezes from RIGHT blows their hair and robes slightly to the left. Clear golden sunrise rim light from behind outlining hair and folds, rich deep blue shadows. Sublime sophisticated painterly realism of a prestige cinematic Chinese xianxia fantasy animation. No weapon, no objects, no ground or cast shadow, no scenery, no text, NO border. True alpha. 3:1 extra wide landscape.

### [女主四姿](../../public/art/gate-cinema/female.webp)

透明，按顺序参考 `gate-cinema/male.webp`、`characters/hero-female.webp`。

> Use case: image editing. Image one is the target. Keep image one EXACTLY including its fully transparent alpha background, composition, feet, proportions, body poses and art style. In each of the four poses replace the male actor with the woman in image two, with the beautiful face and sage green embroidered robes, simple half-up topknot, slim leather bracers and brown boots from image two. Keep entire 3:1 sprite sheet of four poses in one horizontal row, feet fully visible and aligned, clear space around each. True transparent PNG background, clean crisp alpha cutouts, under NO circumstances render any aura, glow, vignette, shadow, ground or other background. No text, no numbers.

### [人间山路](../../public/art/gate-cinema/path.webp)

不透明。

> Use case: illustration-story. Create a majestic full bleed 16:9 movie background matte painting in exquisite painterly realistic Chinese xianxia game style, misty ink colors. A cliff-top ancient Chinese flagstone footpath descending a mountain towards a living, luminous valley below. View from eye level of a person standing right at the TOP of the path looking DOWN the hill. The EMPTY broad path fills lower center FOREGROUND, starts at bottom edge slightly left of center, clearly visible leading AWAY from us gently downhill on a diagonal towards the right of center middle distance then curving left behind rocks. Shallow worn grey mountain stone stairs with tufts of grass. Path must be unobstructed, have no foreground barrier. A venerable crooked pine framing left side and a few copper and cinnabar autumn maple leaves at upper right. Vast breathtaking valley of silver mist and layered craggy teal mountains, a long winding gold river leads toward the light, ancient Chinese tiled roofs of a lively hillside village among pines with glowing amber lights and chimneys permeating dusk. A low setting sun gilds the river and slanting warm light spills across the path, in contrast to cool indigo shadows. Sense of homecoming. No fantasy buildings in sky, no people, no text, no symbols, no border. Horizontal wide landscape 16:9.

### [灯下手稿](../../public/art/gate-cinema/ink.webp)

不透明。

> Use case: illustration-story. A cinematic close-up 16:9 widescreen insert shot for a beautifully painted ancient Chinese xianxia film. Looking DOWN directly onto an antique Chinese scholar's dark wood table by a window in moonlight. Center the image around an OPEN ancient Chinese threadbound manuscript booklet of warm softly textured ivory xuan paper, almost filling the whole image, folded stitched spine vertically down the middle. A small part of the faded indigo-blue cloth outer cover visible beneath the paper. Yellowed uneven edges of the thin pages. Leave both facing pages BLANK, flat and empty for later animation on top. The blue shadows of bamboo leaves at the far edges of the frame. A small bronze Chinese oil lamp with a golden flame near the UPPER LEFT corner casts honey light across the paper. A traditional dark stone ink slab with glossy black ink at the top right and a fine ink brush resting there along the right edge. Cropped details of a spool of red thread, wooden window lattice shadows, scratches and dusk motes. Breathtakingly detailed painterly realism with quiet intimacy and exquisite textures, warm gold against indigo. NO BODY, no hands, no people, no text, NO LETTERS OR SIGNS, pages completely blank. Full bleed 16:9.

### [江舟与云门墨图](../../public/art/gate-cinema/chart.webp)

透明。

> Use case: illustration-story. An exquisite ancient hand drawn ink diagram for two facing pages of a Chinese xianxia manuscript on PURE TRANSPARENCY. Arrangement is wide landscape 16:9. Left and right halves must be separated by a wide vertical gap of transparency down center for a book spine. Ink only, absolutely NO PAPER background. LEFT HALF: A tall rough brushwork Chinese ink landscape map of a winding river running through steep karst mountains, a solitary tiny ancient Chinese riverboat at bottom, several tiny ink dots indicating crossings. RIGHT HALF: A matching ink drawing of an ancient monumental Chinese rectangular stone gateway with one straight simple heavy lintel, NO ROOF, atop a long flight of stone stairs above a sea of wispy curling clouds. Annotations in the form of little constellation diagrams of connected dots and a tiny red brushstroke. Detailed scroll painting, lively brush and dry brush textures, precise and balanced, near black and translucent dark sepia ink with one or two tiny vermilion accents. No text, no characters, no numbers, no border, NO paper, no frame, just two visibly separate atmospheric and delicate ink illustrations FLOATING on alpha with feathered edges. Both drawings fully visible within the frame.

### [交卷双手与线装册](../../public/art/gate-cinema/handoff.webp)

透明。

> Use case: illustration-story. Create a TRANSPARENT background animation sprite atlas of THREE SEPARATE CUTOUT objects, arranged one ABOVE THE OTHER in three rows, on transparent alpha. Portrait format 2:3. These parts will be moved together to form a close up of someone passing a book to someone else. Side view with camera looking very slightly down. TOP ROW: a single elegant adult right hand with forearm in a flowing ivory white Chinese scholar's wide long silk sleeve, subtle embroidery, extends horizontally FROM LEFT EDGE pointing right with open palm up and fingers straight to support a book flat on the palm. MIDDLE ROW: a single closed flat ancient Chinese thread-bound manuscript booklet, lying horizontal, seen from the side and a little above to see its cover with blank pale label, indigo handmade fabric cover, white stitched spine at left, thick layers of worn cream rag pages, very subtle gold floral details. BOTTOM ROW: a single hand of a different adult with forearm in a rustic faded blue linen sleeve extends horizontally FROM RIGHT EDGE pointing left with open palm up to receive this book. Hands empty, well formed, natural, beautiful. Keep each object large and isolated, ESPECIALLY the book separated with completely transparent gaps above and below it. Classic beautiful Chinese historical game cinematic, sophisticated painterly realism, exquisite texture, subtle honey light from above on the hands against cool shadow. No bodies, no faces, no scenery, no text, no lettering, no shadow on background, no borders.
