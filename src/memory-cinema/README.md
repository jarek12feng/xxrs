# 旧梨园与各自远行

`prepareMemory` 取绝对秒数，固定 1600 × 900，每段 9 秒。年月、触发条件、音轨及跳过由外层处理，不在画面中另算时日。素材只随当前段落加载。

| 时间 | 故地重游 | 人物离别 |
| --- | --- | --- |
| 0 至约 2.5 秒 | 旧梨园原景，花枝掠过老树 | 行前居或古渡侧堤，同行人已背好行装 |
| 约 2.5 至 5 秒 | 从木心向外逐轮显出拓印 | 斜阳掠过尺绳或值夜簿 |
| 约 5 至 9 秒 | 拓印在 6.23 秒前后叠化到开花的新枝 | 云气和落叶掠过背影，留下空路 |

梨园对应 `nascentJourney.boat.tree`，家书和年轮见 `src/nascent-journey/rules.ts`。年轮只是拓印意象，不能据此判定年轮变窄的原因。离别按 `src/foundation-journey/reunion.ts` 的主角性别选人。男主对应苏婉宁，女主对应尹照川。`variant="dike"` 按 `src/golden-reunion/index.ts` 固定使用苏婉宁和侧堤。背影到空路以叠化表现时间省略，不包含连续步态，也不预演重逢。

原景使用 `nascent-journey/pear-orchard`、`foundation-journey/reunion-courtyard`、`world-story/golden/tide-dike-council`。正面人物取自 `companionship/{shentinglan,yinzhaochuan}-travel`。新图使用内置 imagegen，使用 Sharp 对图集按中线拆分并编码为 WebP，保留原图透明通道。下列路径相对于 `public/art/memory-cinema/`。

古渡侧堤的正面与背影分别使用 `companionship/shentinglan-tide` 和 `memory-cinema/su-tide`，与交接和勘潮时的束袖行装一致。见[双人画面与服饰](../../docs/su-attire-20261213/README.md)。

## 最终提示词

### rings.webp

Use case: stylized-concept. A single edge-to-edge 16:9 cinematic extreme macro painting in the style of a high-end Chinese xianxia art game, 2048x1152. Old pear orchard, a pruned limb of a centuries-old pear tree on the trunk, its circular sawn cross section facing straight toward the viewer and filling the full height of the screen at center, center of rings exactly center frame. Compelling tactile detail of a hundred delicate ochre tree rings with several periods of closely compressed thin rings and a few fine radial splits, silvery rough deep relief bark with blue green lichen at the sides. A single tiny fresh spring green sprout with two translucent leaves catches light on lower right edge of the old bark. Background far left and right soft out of focus cream white pear blossoms and green bokeh. Warm diagonal low raking sunlight, cool slate shadows. Refined realistic hand painted Chinese gouache concept art, fine dry brush highlights. No lettering, no people, no border, no graphic overlay or seal, no magic.

### spray.webp

Use case: stylized-concept. One isolated natural graceful wind-swept pear blossom bough extending from upper right toward lower left, growing sideways, landscape 3:2 transparent sprite. Pear tree in early spring with several spaced clumps of pure white five-petaled flowers, tiny golden stamens and sparse young translucent chartreuse leaves, some green buds; twisting slender ancient dark umber bark with silvery lichen at right tapering into fine twigs to left. Hand painted realistic Chinese xianxia game art, finely detailed gouache, airy silhouette with gaps, golden backlight on petals, soft cool shadows. Entire bough fully visible, no cropped tips. True transparent alpha background with no scene or ground. No text.

### table.webp

Use case: stylized-concept. Full bleed widescreen 16:9 cinematic 2048x1152 background for a xianxia Chinese game. Closeup looking down at a 50 degree angle at a beautifully worn old dark honey elm table on a Chinese mountain veranda bathed in diagonal ribbons of late afternoon sunlight. Tabletop fills the entire frame except for a sliver at the very top where a distant hazy mountain landscape is out of focus. Center completely EMPTY for props to be composited. Upper left corner only a small black inkstone with a fine bamboo calligraphy brush resting on it, at far right a celadon cup of tea lit from behind, cropped by edge of frame. Thin dappled shadows of bamboo, golden rim light touches the grain of the wood, deep teal shadows. High end Chinese fantasy painterly realism gouache with intricate texture and clean atmospheric depth. No humans, no books, no paper, no text, no stamps, no border.

### cord.webp、register.webp

Use case: stylized-concept. Two isolated still life game prop cutouts SIDE BY SIDE on real transparent background, horizontal 2:1 sheet. Concept art, premium hand painted realism for historical Chinese xianxia game, refined Chinese gouache, warm low sunlight from upper left with slate blue shadows, tactile, intricately textured. View looking down obliquely from 50 degrees. LEFT HALF: one cream rice-paper folded survey chart with delicate sepia Chinese ink landscape of dotted footpaths along a meandering river, a hank of thin weathered flax measuring cord laid on top, cord tied in several small knots with vermilion thread wrapped around each knot and two short dangling red tie tails. RIGHT HALF: one well-used open traditional Chinese blue cloth thread-bound watchman's register with columns of small faint vertical ink brush strokes on cream rice-paper, page corners curl up, a thin vermilion cord bookmark. Each object CENTERED in its own equal square cell. No overlap. Leave clear transparent margin and wide gutter between. No shadows on ground, no humans, no table, no background, no legible lettering, no western books.

### su.webp、yin.webp（以上述两张同行立绘为参考）

Use case: identity-preserve. Repaint the two provided characters as two separate FULL-LENGTH REAR VIEWS, facing directly AWAY from us down the road. Female on left half, male on right half, independent character sprites on a genuinely transparent background. Square image. Preserve their respective hairstyle, bags, clothing colors, materials, shoes and costume silhouette from references. Chinese historical xianxia travel clothing. Both mid stride walking quietly away, a hint of breeze blowing hair, hems and waist ties toward the right. Each is isolated, face completely hidden by rear view, from head to feet with margins, vertical strip of transparent empty space between, no contact. Fine realistic hand painted Chinese game illustration like reference. Golden rim light from upper left, deep blue-gray shadows. No floor, no scenery, no text, no glow.
