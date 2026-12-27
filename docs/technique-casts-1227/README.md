# 双方共用招式与试剑榜站位

## 炼气试剑榜

在独立 Electron 窗口中，从男主新局按指令推进，观摩后登台。三位对手都使用炼气组正式场景。截图取自战斗区域。原图台心位于高度约 60%，前沿约 82%。修正后背景裁切保留台心，两人脚底定位线在 63%，招名移到人物下方。下表命中帧均点击守势。

| 对手与窗口 | 原开场 | 现在的开场 | 交手 |
| --- | --- | --- | --- |
| 巩砚 1280×720 | [台阶](arena-before-0-1280-idle.jpg) | [内圈](arena-after-0-1280-idle.jpg) | [横臂守辙](arena-after-0-1280-contact.jpg) |
| 裴逐风 1600×900 | [台阶](arena-before-1-1600-idle.jpg) | [内圈](arena-after-1-1600-idle.jpg) | [疾步探锋](arena-after-1-1600-contact.jpg) |
| 邱星罗 1280×720 | [台阶](arena-before-2-1280-idle.jpg) | [内圈](arena-after-2-1280-idle.jpg) | [双星照影](arena-after-2-1280-contact.jpg) |
| 巩砚 880×640 | [前景石灯](arena-before-0-880-idle.jpg) | [内圈](arena-after-0-880-idle.jpg) | [窄屏回气](arena-after-0-880-contact.jpg) |

## 筑基宗门内比

隔离窗口挂载正式内比组件，使用男主测试进度。窗口 1280×720，动画以四分之一速检查，截图缩至 960 像素宽。底部留白来自单独挂载场景。三行的对手、准备和攻守不同，伤害不能直接横比。

| 主修和对手 | 起手 | 交锋 | 命中 |
| --- | --- | --- | --- |
| 听松剑经与许砚舟 | [剑掌](blade-start.jpg) | [追风连剑](blade-strike.jpg) | [钟影](blade-impact.jpg) |
| 长春诀与温序 | [灵叶与双流](spring-start.jpg) | [青木缚形](spring-strike.jpg) | [缠身](spring-impact.jpg) |
| 归元息与沈砺 | [蓄息](breath-start.jpg) | [归元气刃](breath-strike.jpg) | [破招落点](breath-impact.jpg) |

## 扩展功法

- 在 `src/combat/manual-arts.ts` 登记功法和招式。主修可有多个招式，`mainCombatArt` 指定代表招。只借到一招或持剑时单独核对可用性。
- `prepareManual` 按施术者视角把当合攻防转换为增减量。共用的 `techniqueContact` 合并法宝与护势。情境和选招由各自战斗提供，主修、灵草、灵力、顺序、打断与存活检查仍按各自战场规则执行。NPC 策略评分看已提交的战况。
- `DuelSkill` 可指定招式来源与单招动作。未指定时按流派取默认值。扩展图形时同步更新 `TechniqueTrace.vue`。角色动作帧、已有效果和场景专属命中演出仍可单独配置。
- 用 `tests/shared-technique.test.ts` 对照双方施招。初始伤敌和承伤各 20，上合守势，对人族、辨影来招，连剑为 28/25，缚形为 13/12，气刃为 33/22。这里比较招式本身，未叠加境界和整场战斗修正。用 `tests/technique-cast.test.ts` 检查同合动作、招名和清理。
