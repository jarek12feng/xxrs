# 药乡入道与听松入宗：独立场景候选

日期：2026-11-05。使用内置 `image_gen` 分别实际生成两张背景。仅为美术候选，未接入游戏，不代表剧情、角色行走、真实 UI 或 Windows/Steam 验收。未提交、未推送。

依据：`AGENTS.md`、`docs/art-direction.md`、`docs/narrative/09-world-and-sects.md`。听松为依靠药路、炼丹和护送的地方中小宗门；丹堂与剑院属于同一宗门。

| 交付文件 | 用途 | 实际原图 | 导出 | 文件大小 |
| --- | --- | --- | --- | --- |
| [herb-ferry-arrival.webp](exports/herb-ferry-arrival.webp) | 雨后药运渡口、药乡求道起点 | 1672×941 PNG | 1920×1080 WebP | 777772 bytes |
| [tingsong-admission-court.webp](exports/tingsong-admission-court.webp) | 山门药坪、拜师交谈场景 | 1672×941 PNG | 1920×1080 WebP | 851830 bytes |

## 归档

- `originals/`：工具 PNG 原图完整复制，未改动；工具默认缓存源路径记录于元数据。
- `prompts/`：两次调用的完整提示词；均设置 `transparent_background=false`，独立生成，无参考输入。
- `exports/`：精确 16:9 的交付 WebP。
- `QA/metadata.json`：真实尺寸、工具来源、文件大小、SHA-256、转换参数。
- `QA/*-320x180.png`、`QA/*-96x54.png`、`QA/contact-sheet.png`：从最终 WebP 解码后生成并实际查看的缩略图。
- [QA 记录](QA/review.md)。

导出采用 Pillow `ImageOps.fit` / LANCZOS，在极小居中裁切后放大至 1920×1080，WebP quality=93、method=6。原生生成分辨率并非 1920×1080；放大不增加原始细节。未进行内容重绘或合成。

本次仅新增此目录内文件，已有其他工作区修改属于并行任务。未修改 src、public、存档或其他文档。资产制作未运行应用测试或构建，不作游戏功能验证声明。

## 2026-12-04　渡口布药包

用内置 ImageGen 生成透明道具，以游戏中渡口实屏为画风和光线参考。归档 [1536×1024 原图](originals/ferry-herb-pouch-20261204.png)。导出时裁去透明留边并缩至 384×223，发布文件为 [ferry-herb-pouch.webp](../../../public/art/initiation/ferry-herb-pouch.webp)。

### 提示词

```text
Use case: stylized-concept. A single transparent 2D cutout game prop for the referenced Chinese cultivation RPG river landing. One humble hand-carried, low and broad rectangular bundle of dried herbs wrapped in natural unbleached tan flax cloth, with two soft folded corners and a clearly visible tied loop of muted dark red cotton cord. One small indigo stitched repair on the cloth, no writing. Three-quarter view from slightly above, resting flat, perspective and brushwork matching the wet stone foreground in the reference, soft cool daylight from upper left. Substantial, compact silhouette readable at 70 pixels. Worn handwoven cloth, muted ochre and cream, textured painterly realism. One bundle only with generous transparent margin. True transparent background and clean alpha. No ground plane, no cast shadow outside the object, no backdrop, no effects, no frame, no labels or text. The reference is only for the environment and style, generate the isolated prop as a new asset.
```

## 2026-12-04　漂回的药篓

用内置 ImageGen 生成竹篓透明道具，以渡口游戏实屏为光线和画风参考。[原图](originals/ferry-drift-basket-20261204.png) 为 1382×1138，裁去透明留边后导出 [288×258 WebP](../../../public/art/initiation/ferry-drift-basket.webp)。查过后显示的红绳由场景状态控制。

```text
Single transparent cutout game sprite, historical Chinese xianxia hand-painted realistic environment prop. A squat small old round bamboo medicine basket, wide mouth with a rough wet dark grey-blue cloth nearly covering the opening, soaked natural bamboo weave, darkened bottom with a few drips close to the weave, no large handle, no lid, no text. Three-quarter view slightly above, exactly for sitting on the rainy stone edge of the referenced herb boat landing. Quiet blue daylight, readable grey muted ochre contrast. One upright basket centered, naturally asymmetrical craft detail, isolated on true transparency, no floor or shadow outside the prop, no labels, no other objects. Reference only for light, scale and painterly style.
```
