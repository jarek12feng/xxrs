# 沉井遗府与灯下之约

`prepareOath(canvas, kind, gender, variant, promise)` 在 1600 × 900 画布上按绝对秒数取景。调用方决定触发、跳过、声音与播放结束。绘制函数不读写存档，不推进年月。光晕、雾、微尘和插值复用 `src/realm-cinema/layers.ts`。

| 剧情 | 秒数 | 镜头 |
| --- | --- | --- |
| 沉井胜后 | 0–2.7 | 石偶胸口灵光熄灭，分两步让路 |
| | 2.7–5.1 | 水纹铜盘转过半周，合缝 |
| | 5.1–8.6 | 两扇门退入门框，视线穿过门洞 |
| | 8.6–12 | 传承室中三道运功痕迹依次亮起，尚未选择传承 |
| 尹照川结契 | 0–3 | 暮色庭院，灯照梅花 |
| | 3–6.5 | 茶汽与案上成对的信物 |
| | 6.5–11 | 两人依次伸手，玩家一侧先动，掌心各托一件 |
| | 11–15 | 纸上逐笔写出“同行”，镜头拉远 |
| 苏婉宁结契 | 0–5.97 | 小院灯火、六姿态走近与抬眼 |
| | 5.97–11.05 | 案上的信物与两人手中所持相符 |
| | 11.05–13.54 | 写下“同行” |
| | 13.54–16.49 | 双手从两侧伸出，指尖轻触、掌心相叠、回握 |
| | 16.49–21.54 | 相视靠近，叠化至抵额近景 |
| | 21.54–25 | 两人依偎，江灯亮起，镜头拉远 |

苏婉宁分支的叠化终点如表。影片标识为 `vow`，尹照川原版为 `yinVow`。两者复用场景、约书和信物绘制，前者另加载五张图和 25 秒配乐。苏婉宁最后一句对白从本次结契的信笺或实际约定中选择。抵额图若缺失则保留相视镜头，其余关键层加载失败沿用演出窗口的退出机制。见[新版分镜与素材](../../docs/su-vow-20261213/README.md)和[原始双人画面与服饰](../../docs/su-attire-20261213/README.md)。

结契的 `variant` 值为 `map` 时用两份归路图，`cord` 或省略时用两截素绳，筑基的 `letter` 用灯案纸纹折成信笺。信笺和“同行”是约定的意象，不新增物品，不代写角色姓名、礼式、宾客或具体誓词。沉井镜头不指定下井分工。沿用游戏已有的 `public/art/characters/golem.webp`、`public/art/foundation-journey/well-echo-chamber.webp` 与 `public/art/important-scenes/covenant-courtyard.webp`。

## 素材与提示词

内置 imagegen 生成，转码为 WebP 保存到 `public/art/oath-cinema/`。双手与信物保留透明通道，信物拆成两个文件按选择加载。

### gate.webp

Wide cinematic 16:9 Chinese xianxia RPG background matte painting, finely detailed realistic gouache brushwork, poetic and atmospheric. Symmetrical ancient sealed Chinese double stone door underground at the bottom of a vast sunken well, head on low angle straight view. A vertical hairline seam in the very middle of the image divides two MASSIVE flat sliding doors. Circular archaic bronze medallion with concentric curling wave engravings centered exactly across BOTH halves of the sealed door. Moss, wet stone and hints of oxidized copper. Rectangular door covers the central 55 percent of the image width and rises from 83 percent of image height to almost the very top edge of the canvas. Huge engraved stone jambs frame both sides, dark ruined pillars with delicate fern vines, streaming water drips down sides, hanging roots. Thin sheet of still reflective water at the bottom 17 percent of the composition. Shafts of pale turquoise daylight from above, warm golden braziers in side niches, deep blue green shadows, cinematic contrast. No people, creatures, inscriptions, letters, bars or labels, no objects in front of the actual doors, no steps, no statues. Detailed sharp 4k.

### desk.webp

Single widescreen 16:9 Chinese historical xianxia RPG background matte painting, finely detailed realistic digital gouache. Intimate, dreamy still life closeup shot with cinematic focus on the top of a low dark polished rosewood writing table on a riverside terrace at dusk. The tabletop fills lower two thirds of image. On tabletop at the far left and right rear corners a matching pair of traditional square wooden Chinese lanterns with warm golden rice paper glowing delicately with plum blossom illustrations. Two small celadon tea cups near the lamps, ink stone and elegant bamboo calligraphy brush towards right edge. A single square sheet of entirely BLANK pale handmade cream paper, subtle fine vermilion patterned border, in the CENTER of the desk, seen obliquely. NO TEXT. Glowing pools of honey colored light from the lanterns on the table. White plum petals scattered gently. In far background, beautiful defocused hazy blue and lilac twilight, quiet river, traditional Chinese village glowing bokeh lights, silhouettes of distant mountains, blossoming plum branch at top left. No people, no hands, no writing, no text, no scrolls. Cinematic contrast, tactile luxurious details.

### hands.webp

Chinese historical xianxia story game, realistic hand painted digital gouache with finely rendered fingers and embroidered silk. Asset sheet on genuinely transparent background. Wide 3:2 canvas. Exactly TWO completely separate isolated horizontal sprites stacked one above the other, with a clear horizontal strip of transparent padding between them. TOP HALF: one elegant adult Chinese man's extended right forearm in flowing midnight blue ancient Hanfu silk sleeve with understated antique gold cloud embroidery and ivory inner cuff, sleeve starts at left edge, ending at right in a relaxed extended EMPTY anatomically correct hand palm facing UP as if offering a small present. BOTTOM HALF: one elegant adult Chinese woman's extended left forearm in pale celadon ancient Hanfu silk sleeve with fine gold plum blossom embroidery, sleeve starts at right edge ending at left in a relaxed extended EMPTY anatomically correct hand palm facing UP as if offering a small present. Both hands in three quarter side view seen from slightly above. Warm lantern light from above, cool violet shadows. Only forearms, no bodies, absolutely no items held, no text, no dividers. Arms fully separate, never touching. Realistic proportions.

### map.webp、cord.webp

Chinese historical xianxia RPG item illustration asset sheet with TWO separate isolated game sprites, side by side in a single row with a generous clear gap between, transparent background. Wide 2:1 canvas. LEFT HALF: one small, neatly folded, pocket sized old parchment map with a delicate green-gray ink wash landscape route of mountains and rivers, folded into a rectangular packet, tied with thin pale hemp string. RIGHT HALF: a single short piece of plain light honey tan braided hemp cord tied in one elegant loose double coin knot with two short frayed ends curving downwards. The knot is the main subject on the right and occupies the same amount of space as the map. Three quarter view from slightly above as if resting on an open hand. Realistic detailed hand painted digital gouache, warm lantern highlights from upper left and subtle blue shadows, fine natural fibers. No ground or cast shadows, no hands, no text, no labels, no jewelry or gems. Do not crop.
