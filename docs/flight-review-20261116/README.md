# 河谷雪山飞行样板（2026-11-16）

本地实现，尚未提交。以 `9895931` 的干净 main 为起点。

## 范围

- 晴川药庄 ↔ 雪线旧门的 flight 行程，在既有成功抵达通知后播放 9 秒全屏演出：起飞、河谷群山飞掠、目的地显现、下降落地；进入按钮回到真实现场。
- RiverSnowFlight 只读游戏数据，不发领域命令，不改变时间、资源、种子、通行门槛、存档版本。暂停、后台、减少动态、略过和卸载均清理/暂停帧时钟；图片就绪后开始，不执行离线补帧。
- 两条地图入口共享样板，演出时卸载原地图角色，避免两套时钟和隐藏按钮同时存在。其他路线保持原地图旅行。
- 全景缓慢横移；近远云雾按不同速度周期平移，近山层形成视差；两端使用现有真实地点背景。循环限于飞掠装饰，抵达不会无限重复。
- 三境男主新增对应衣装的透明姿态：筑基前倾御剑、金丹直身凌空、元婴踏虚迈步。分别使用轻微御风起伏、稳定悬浮、踏虚轻移与微弱光影；起落文字也区分境界。静态姿态加整体运动，不声称逐帧步态或布料模拟。
- `heroFlightAppearance` 为共享素材入口，地图 PathTraveler 同样使用三境飞行图并保持朝向；没有专用姿态的人物保留自身素材，不借用男主。
- 本轮没有新音频制作或独立音轨控制，沿用游戏现有音频链路。

## 浏览器试玩证据

独立端口 5236，`tools/river-snow-flight-preview.html`。启动检查点通过公开命令研习御剑、过沉井/出口、完成渡口并到药庄；不读取或写入玩家存档。

1. 药庄月 557 → 雪线月 559；暂停在飞掠段，恢复后完整落地，点击“步入雪线旧门”确实显示 FoundationPanel 雪线现场。
2. 同档月 559 → 药庄月 561；反向飞行文案与两端场景正确，暂停后略过，点击进入确实显示药庄现场。
3. 演出、暂停、略过、进入过程中种子一直为 476557059，月份仅在旅行命令时改变。
4. 1280×720 实际操作去返、暂停和略过；1920×1080 核对完整画面、按钮与元婴/金丹姿态，完整截图见下。修复实玩发现的焦点导致外层 overflow 容器自动滚动问题，改为视觉层裁剪，复验 scrollTop 为 0。
5. 金丹、元婴通过预览页右上“姿态预览”只读替换展示境界验证，**不是将正常角色玩到金丹/元婴，也没有验证两境实际旅行结算**。切换姿态不修改检查点状态。
6. 浏览器 error 日志为空。截图时少量开发检查点文字/按钮是工具页专有，正式界面没有。

![筑基御剑](foundation-cruise.png)
![雪线落地](snow-arrival.png)
![金丹凌空](golden-cruise.png)
![元婴踏虚，1920桌面](nascent-cruise-1920.png)

## 自动检查与边界

- 全量 npm test：319 文件 / 1,996 项通过。随后收敛两地图文件格式改动、修正起飞背景淡出时点，定向三文件 13 项再次通过。
- 最终 npm run build 与 git diff --check 通过。构建仍有既有大 chunk 提示，本轮未优化全应用包体。
- 新增回归覆盖样板匹配、四阶段、暂停/后台恢复、略过、减少动态、卸载迟到帧、三境素材与身份回退；原旅行规则和固定种子测试继续通过。
- 四张 WebP 合计约 912 KiB，运行时按需载入当前姿态及全景；帧内仅计算小型只读投影和样式，不遍历游戏状态、深拷贝、序列化或存储。未做低配设备帧率基准，不宣称性能验收。
- 尚非正常存档持久化往返、完整新档、陌生玩家、真实音频听感或 Windows/Steam 验收。全屏山河演出仅这条样板，尚未推广其他地貌。

## 素材来源与提示词

使用 imagegen 内置生成，参考 `public/art/hero-v2/{foundation,golden,nascent}-idle.webp` 保留同脸、衣装；生成 PNG 保留在本机会话生成目录，项目用 cwebp q86 转为 WebP，保留 alpha。未覆盖原人物素材。

- foundation-flight：Chinese xianxia cultivator, exact same male face and sage green/ivory leaf embroidered hanfu, side view facing right, slightly leaning forward, both boots on slim Chinese flying sword, hair and robes streaming left, full body, true transparent background, no landscape or text.
- golden-flight：same Golden Core male jade/silver cloud costume, upright suspended standing posture, arms calmly behind back, relaxed feet, facing right, robes/hair streaming left, no sword, true transparent background.
- nascent-flight：same moon-white/indigo/lavender costume, gracefully stepping through empty air, raised knee, relaxed hands, facing right, robes streaming left, no sword/scenery, true transparent background.
- river-panorama：wide painterly Chinese xianxia landscape, high oblique aerial river valley, silver winding river below, layered jade-green mountains, distant snowy peaks, pale luminous sky, restrained atmospheric perspective, no people/buildings/UI/text.
