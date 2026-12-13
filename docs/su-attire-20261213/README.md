# 苏婉宁的衣装与双人画面

## 标题与剧情

[首次进入](start.webp)和[继续游戏](title.webp)都用成年后的两人遥望云门。无档与男主存档使用这张题图。女主存档保留原有人物组合。标题画属于卷首插画，不把苏婉宁提前放进十六岁的渡口剧情。

![首次进入游戏](start.webp)

筑基勘路沿用原先的蓝白衣裙。到了古渡，递药、展图、卷图、掌舟和离岸换束袖外衣。元婴礼庭会面用月白衫，去水边干活仍穿束袖。下图为三张透明立绘的并排对照，实际按场景分别加载。

![从左到右为勘潮行装、礼庭月白衫与结契礼服](attire.webp)

筑基交换信笺或金丹互赠归路图、素绳后，约书写完“同行”，画面在第 12.45 秒开始转至相拥抵额。女性角色的另一条伴侣线保留原有演出。金丹小院里两人礼成后站得更近。第一次坐下吃饭时，苏婉宁捧汤，玩家可以选“就着她的手喝一口，挨近些坐”。日后回访沿用家常饭，重读礼后存档不会补播新婚夜。

![结契演出第 13.4 秒](embrace.webp)

![礼后共餐](dinner.webp)

## 复核方式

- 隔离 Chrome 在生产构建 1280×720 进入空档标题再点“新的旅程”。标题期间十份新素材仅请求题图，进入建角后标题背景撤下。开发构建另查 390×844 空档和 1024×768、1280×720、1920×1080 继续游戏。
- 由 `finishGoldenCompletion(goldenLateCheckpoint(), 'self', 'marry')` 取得备礼检查点。隔离页面挂载小院组件，使用游戏命令完成行礼和共餐，点击尝汤选项。单独调用演出绘制模块检查第 9.4、12.4、13.4 秒，以及古渡送别正面和背影。插画近景为静态绘画叠化，动作图集为分姿态切换。
- 运行素材共十张 WebP，合计 3,005,416 字节，均已核对构建产物。内置 imagegen 生成，Sharp 分列、适配原有画布和编码，透明图保留原有透明通道。没有引入运行时图像库。
- 首张参考拼图依次为项目已有的苏婉宁行旅与结契立绘、筑基主角、标题主角与苏婉宁、绘图立绘、听松山居与结契小院。动作参考拼图取自原递药、测记、金丹共餐、衣袖和人物肖像。新衣动作参考第一套束袖行装，背影参考旧背影，礼后共餐和衣袖参考相拥画面。

## 运行素材与最终提示词

### 月下望门

[public/art/title/moon-gate.webp](../../public/art/title/moon-gate.webp)

Create a single stunning full bleed 16:9 wide landscape Chinese xianxia RPG main menu key painting, NO text, NO interface, no frames. The attached sheet is character and style reference only. Reimagine its lower LEFT moonlit terrace as a cinematic close view with the two adult protagonists on the RIGHT. Left 42% is dark negative space with shadowed pine boughs, misty indigo mountains and small distant lantern lights, reserved for game UI. Behind them is a luminous full ivory moon near x=56% y=23%, a distant high Chinese heavenly gate atop needle peaks rising through a wide river of glowing silver clouds, tiny golden lantern windows, a few swallows. On right show two exceptionally attractive but recognizable adult Chinese cultivators as fellow travellers, large thigh-up PROFILES, dramatic warm lantern side lighting from left and subtle cool rim light. Male face at x=64% y=36%, slightly ahead, looks up left at the moon like the fourth figure in the reference, long jet black hair half in topknot with windblown green ties, green and ivory bamboo embroidered hanfu robes. Female cartographer face at x=81% y=43%, beside but separate from him, slightly turned towards viewer, thoughtful faint smile looking left over the valley, holds her rolled paper map. Match reference woman, distinct thick over-shoulder black braid, loose wisps, simple silver hairpin, elegant blue and white wrap dress with a flowing translucent light blue sleeved outer layer with silver wave details, dark sash. Flattering three quarter view, visible luminous eyes. No romance yet, no touching. Wind sweeps hair, sashes and a few sparkling golden pine needles toward right edge. Both heads fully inside frame. Painterly exquisite Chinese guofeng watercolor and gouache digital illustration like the character references, fine ink details, cinematic depth, stunning faces, richly contrasted midnight blue and gold. Not photo, not chibi, not 3d. No typography or logos.

### 勘潮、礼庭与结契三套衣装

[public/art/companionship/shentinglan-tide.webp](../../public/art/companionship/shentinglan-tide.webp) · [public/art/companionship/shentinglan-jade.webp](../../public/art/companionship/shentinglan-jade.webp) · [public/art/companionship/shentinglan-ceremony.webp](../../public/art/companionship/shentinglan-ceremony.webp)

Make ONE production transparent PNG landscape 3-column full-length sprite atlas for a Chinese xianxia game. Reference sheet is for identity and art style ONLY. Exactly THREE separate same-size full body drawings of the SAME ADULT Chinese female cartographer from top row, evenly spaced side by side on alpha transparent background. NO men, scenery, shadows, floor, labels or grid. Columns centered at 16.67%, 50%, 83.33% of width. Leave clear empty vertical gutters at one-third and two-thirds, no overlaps. All three from head to shoes, standing, hair and feet aligned at same level, fill 92% canvas height. Compact elegant silhouette. ALL FACE slightly toward viewer's LEFT like the reference woman in column five. Preserve her face, soft dark eyes, warm slight smile and thick long BLACK BRAID over one shoulder, wisps and hairpin, natural human proportions. Match the exact delicate hand-painted semi-realistic watercolor guofeng style of references. Each has a distinctly different fully clothed flowing traditional Chinese costume. LEFT sprite: sea expedition outfit, fitted deep indigo short belted outer robe, sleeves tied close with leather bracers, turquoise sash, blue-green split overskirt over dark pants tucked into tall brown boots, small brown map case at belt, holding a rolled chart at her side. MIDDLE sprite: mature master surveyor, luminous pale moon-jade and ivory full length layered silk hanfu with long airy sleeves, fine silver river embroidery, long dark teal belt ribbons, silver hairpin, she holds a neatly folded sand-colored paper map in front of her waist. RIGHT sprite: covenant ceremony, warm muted vermilion red floor length traditional hanfu with long silk sleeves, subtle fine gold plum blossom embroidery on hems, cream crossing inner collar, rich deep red sash, a small gold plum blossom hairpin with red drops on her black braided hair. Both hands folded within her sleeves. No props in third. No veils or crowns. No lettering, no decorative effects, no backdrop.

### 递交灵草

[public/art/handoff/su-tide-work-v2.webp](../../public/art/handoff/su-tide-work-v2.webp)

Transparent background PNG 3:1 horizontally wide sprite sheet for an original Chinese RPG. EXACTLY FOUR separate full length standing poses in a single evenly spaced horizontal row, all face LEFT (nose to the LEFT). Redraw the FIRST ROW of reference image 1 as four isolated animation cels, changing only their costume to the DEEP INDIGO long-sleeved travel outfit from LEFT of reference 2. Match that exact adult Chinese woman's face, thick black braid over shoulder, blue belted coat, narrow tied sleeves and leather bracers, hip satchel, boots. Full view hair to soles, consistent size and body position. Across all 4 frames she is standing in place, three quarter view facing the left edge. First she looks down tying shut a small tan drawstring medicine pouch with both hands. Second she starts offering this pouch to the left at chest height. Third she extends both arms straight out to the left presenting the pouch to someone offscreen. Fourth, having given it away, no pouch, empty hands clasped at her waist smiling. Separate poses with clear transparent gutters at 25%,50%,75% width. No overlap, no text, no grid or labels, ground or shadow. High detail hand painted Chinese guofeng watercolor like the references. No other rows, no background.

### 测记与休养

[public/art/friend-journey/su-visit-poses-v2.webp](../../public/art/friend-journey/su-visit-poses-v2.webp)

Transparent PNG ultra-wide horizontal five-pose full-body sprite sheet for Chinese RPG. Repaint ONLY the SECOND ROW OF FIVE poses of reference 1 (woman working on a map), keeping those gestures, full bodies, and exactly the same pose order. Replace their outfit with the DEEP INDIGO long-sleeved field travel outfit from LEFTMOST of reference 2. All five are SAME adult Chinese cartographer woman with same thick black braid over one shoulder, navy belted tunic with teal sash and brown leather bracers and hip satchel, boots as leftmost reference 2. All look slightly toward RIGHT edge. Exactly FIVE equally sized, equally spaced full length separate drawings IN ONE WIDE HORIZONTAL ROW on transparent background, no overlaps, clear empty vertical gutters separating each. Full body from hair to boots aligned to the same baseline. 1: looking up with a closed rolled map. 2: unfolding a parchment map and looking down at it. 3: tracing route on open map with one fingertip. 4: rolling up map. 5: holding sore forearm with other hand, map tucked in belt. No other rows, props or figures. No text, no outlines around frames, no floor/shadow, no grid. Match watercolor guofeng illustration detail and natural anatomy. Use panoramic landscape 3:1 ratio.

### 侧堤送别

[public/art/memory-cinema/su-tide.webp](../../public/art/memory-cinema/su-tide.webp)

Make a transparent full-length walking animation key pose cutout for Chinese RPG. Repaint reference one (rear view) with the dark indigo travel outfit from the leftmost figure in reference two, preserving exact back-facing walking pose, a single figure. Same young adult Chinese female cartographer seen directly FROM BEHIND, walking away from camera, entire figure top of hair to soles of boots within frame. Long black braid down her back, hairpin, windblown loose wisps, wearing deep indigo belted robe, full length tight long sleeves bound with leather bracers, dark teal sash and small brown side satchel, wind lifts her split overskirt to the right, dark trousers tucked into tall brown boots, left arm holding a rolled map. No bare legs or shoulders. Match reference 2 watercolor guofeng painterly semi-realistic character detailing. No other figures, no scenery, no floor or shadow, no lettering, no effects. Transparent background. Portrait aspect ratio 1:2.

### 交换信物

[public/art/oath-cinema/su-hands.webp](../../public/art/oath-cinema/su-hands.webp)

Edit the first image, a two-row transparent game sprite sheet. Keep its EXACT layout, hand pose and hand positions and scale, reproduce it as closely as possible except the sleeves. The two empty open hands must stay in the SAME PLACES. The upper arm extends in from left and ends in a masculine upturned palm towards the right edge centered at 77 percent across and 21 percent down. The lower arm extends in from right and ends in a feminine upturned palm towards left edge centered at 21 percent across and 70 percent down. No visible body or face. Match the two characters' CLOTHES ONLY from reference two. Man's upper sleeve in moss green with delicate fine golden bamboo leaf embroidery and an ivory cuff. Woman's lower sleeve in muted vermilion red silk with gold plum blossom embroidery and a cream cuff. Seamless lifelike painterly natural hands in the same warm sunset side lighting. Completely transparent background including empty space between hands; keep center horizontal dividing strip clear transparent from 47% to 51% image height. No text, no lettering, no added props. Landscape orientation 1536 wide 1024 tall, like reference one.

### 灯下抵额

[public/art/oath-cinema/embrace.webp](../../public/art/oath-cinema/embrace.webp)

Create one wide cinematic 16:9 landscape romantic close-up illustration for the conclusion of an original Chinese xianxia role playing game's covenant ceremony, no text. Attached sheet is character and setting reference only. Same TWO young ADULT Chinese cultivators as reference row, exactly one man and one woman. In the center a chest-up intimate moment: their foreheads gently touch, noses almost touching, eyes closed, tender little smiles, she nestles into his arm as he leans down to her. Both in beautiful side profile, eyes at 42% height. His arm embraces her shoulders naturally. Focus on faces, keep hands out of frame. Man on left, same recognizable male as reference 3 and 4, long black hair half tied in high topknot with sage green ties, green and cream bamboo embroidered hanfu. Woman on right facing left has the same face as reference 2, distinctive thick black braid falling over her near shoulder, loose wisps, small gold plum blossom hairpin and tiny red drops, elegant muted vermilion red long silk outer sleeves with restrained gold plum embroidery over cream crossing collar and deep red sash. Background is the LOWER RIGHT reference river courtyard at dusk, soft blurred amber paper lantern glow illuminating cheeks, deep blue and lavender distant mountains and river, plum blossoms above. Uncluttered. A warm private moment after exchanging vows, a fine breeze. Delicate luminous painterly Chinese guofeng digital gouache, fine ink linework and exquisite character detail matching the reference portraits, cinematic backlighting. No other people. Not photo, not chibi, not 3D. No writing, no border, no logo, no panels.

### 礼后第一顿饭

[public/art/ceremony-life/meal-vow.webp](../../public/art/ceremony-life/meal-vow.webp)

Single cinematic 16:9 widescreen hand painted Chinese guofeng xianxia game illustration. Continuation of reference 1. The same two adult Chinese cultivators wearing exactly the same outfits and hair as reference 1 now sit side by side close together on a bench at a wooden dinner table in this same lantern-lit riverside courtyard at dusk. Use lower left scene in reference 2 as dinner setting and table props reference only. Medium shot. The handsome man on left in ivory and green bamboo hanfu topknot is smiling and looking at the woman. The beautiful adult woman on right has a thick dark braid and a gold plum blossom pin and is wearing the same muted vermilion red embroidered hanfu as reference 1. She leans against his shoulder with a bright intimate smile while offering him a small porcelain bowl of steaming soup in her two hands. Keep fingers natural. Focus on the quiet closeness of the couple. Both faces in upper middle of canvas at x=45% and 60%, y=33%. Table below with two small dishes, tea, chopsticks and red dates, softly lit paper lanterns in background, lavender sky and river with moored fishing boats beyond. Soft glowing warm light. No other figures, no modern props. No text, no captions, no logos. Single exquisite detailed painterly image matching reference 1, not a panel or sheet.
