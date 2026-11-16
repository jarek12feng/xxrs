# 2026-11-16 礼庭与首次护渡互动复验

本轮使用 `tools/nascent-after-review.html` 读取月 3520 的真实存档副本，以正常命令推进到月 3530 礼庭，再经浏览器按钮走到月 3533 首次护渡完成；不写 IndexedDB。正式存档仍停在上一轮完成位置，没有倒档重领奖励。桌面复验尺寸 1280×720。

## 修复

- 礼庭原先选择仅换文字。现在回礼先显示主角拱手（650ms），再显示使者含笑颔首（2200ms），随后恢复倾听；询问护路保留认真站姿。使用共用可取消播放接口，连点替换、卸载或页面隐藏时取消，减少动态效果时直接显示静态回应。
- 澄渊宗使者原图向左，衡璇院使者向右。修正统一镜像造成的背向交谈，同时让礼庭左侧站位的使者朝向主角。
- 礼庭交谈接入既有 `study` 短音效及全局静音/音量链，新的选择或关闭取消前次音效，不改变年月、关系或奖励。
- 护渡在命令确实改变舟位/护持后，测绘员分别回应主潮放行、湾内停舟、收势等待、落脚处稳定和登岸系舟。加载已完成存档不重播对白。动作、衣冠继续使用当前元婴素材，收势及完成均恢复站姿。
- 无领域规则、数值、存档结构改动；无需迁移。

## 浏览器证据

- 分别向两位使者回礼、询问护路、关闭并回到现场。礼庭交谈月数保持 3530。
- 月 3530→3531 勘察；主潮护持不耗月；引舟月 3532；收势保留回水湾位置且不耗月；侧岸护持不耗月；登岸月 3533。完成后为收功站姿，测杆/航图及完成文案可见，无阻塞。
- 复验页通过实际 HTMLAudioElement `playing` 事件确认 `study.ogg`、`guard.ogg`、`boat-step.ogg`、`rest.ogg`、`rescue-clear.ogg` 开始播放；浏览器警告/错误日志为空。这是文件实播链证据，不是人耳音色、混音与设备音量验收。
- `ceremony-gesture.jpg`：玩家回礼；`envoy-expression.jpg`：使者含笑颔首；`crossing-crew-reply.jpg`：主潮护持与回应；`crossing-response-complete.jpg`：登岸回应和完成状态。
- `npm test`：317 文件、1985 测试通过；`npm run build`、`git diff --check` 通过。构建仍有大 chunk 提示。测试涵盖回礼/回应顺序、改问取消旧姿态、卸载取消、焦点恢复、舟队回应和完整护渡流程。

## 新素材

内置 imagegen 生成并检查，未走 CLI/API fallback。源参考为元婴站姿及两位使者原图；保留衣冠、面容身份及原生朝向。保存到 `public/art/review-fixes/ceremony-replies-v1.png`。透明三列图集，按等宽列显示，不替换原素材；生成尺寸为 1774×887，比例与每列 2:3 匹配。

最终提示词：

> Create a single transparent sprite atlas for a Chinese cultivation game, 1536x768 landscape, three equally sized 512x768 columns. Each column contains exactly ONE full body figure matching its respective reference image, same height and feet baseline, centered with clear transparent margins, no ground shadows, no text, no grid. Reference 1 left column: same young male cultivator, exact white/navy/lavender embroidered robe, hair and jade belt; facing LEFT as original, hands together in respectful Chinese gongshou greeting at chest, gentle appreciative smile and slightly lowered head. Reference 2 middle column: same brown-robed young male envoy with original book held carefully, facing RIGHT as original, warm modest closed-mouth smile and slight courteous nod. Reference 3 right column: same middle-aged bearded envoy, navy gray and pale sage robes, same bamboo scroll, facing LEFT as original, calm friendly slight smile and nod. Preserve identities, costume palettes, original illustrated painterly sprite style, body proportions and full body framing. Change only pose/expression as described. No fighting, weapons, effects, extra limbs, accessories or backdrop. All three separate figures fully inside their own equal column.

边界：本轮新增表情仅覆盖在场的两位轮值使者和男性元婴主角；其他来客沿用原立绘。未声称全人物表情、Windows/Steam 或人耳听感验收完成。
