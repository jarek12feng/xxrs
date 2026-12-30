# 旧档出场与过场衣冠，2026-12-30

## 仍然可达的剧情

男主新主线进入分卷后由 SecondScene 演出。旧档没有启用分卷、第二卷或高境界主线时，App 仍会打开独立剧情。影片走独立的 CinemaScreen，新档与旧档都能触发。重复读档不会重新播放已结算的影片。

以下在本地 Chrome、1366 × 768 下通过游戏存档接口放入独立进度，刷新后点“继续游戏”。存档由现有命令路线生成，按节点分段操作。截图均为游戏实屏，末节另列单独绘制的镜头。

## 贺崇

- 新主线取 [既有路线](../peer-realms-1229/README.md) 的北台节点，人物本人金丹，招势强度另计。[战帖](north.jpg) → [首次交锋特写](first.jpg) → Esc [回到交锋](after.jpg)。
- 旧档按 tests/war.test.ts 的长春阵法路线渡劫，从[古渡](ferry.jpg)点入北台，选择[接生死帖](offer.jpg)并确认。[元婴特写](elder.jpg) → Esc [第一合](duel.jpg) → [守住阵心](guard.jpg) → [刷新重载第二合](restored.jpg)。两次读入第一合分别验证出招与重载。起势加载 he.webp，第二合变招加载 he-turn.webp，动作图只在当前人物需要时加载。
- 另按断碑驿的来信日期验证结丹前后。雪院贺崇的留影保留往昔衣着，影阵里的顾沧遥固定为当年金丹。

## 苏婉宁

按 [高境界命令路线](../high-1229/play.ts) 的 spring、46793、fair 进度，到真星处按 Enter 选择“请婉宁留下传图”。[阵笔](truth.jpg) → [正面](face.jpg) → [背影](back.jpg) → Esc 并重载[旧界闸](note2.jpg)。本次她已结婴，选项结算后下一位出场者是沈渡虚。结契仍着礼服。

## 秦照晚

按 tests/qin-zhaowan.test.ts 的种子 277，旧版长春路线到古渡、北岭及地火炉。点“故人刀”进入[红衣问刀](entry.jpg)，[听雪出鞘](valid-qin.jpg) → [交手](blades.jpg) → [守势化劲](blades-act.jpg) → [第二合](blades-end.jpg)，另读[地火炉](fire.jpg)。本人金丹，谈话与拔刀分图。出招后两方气势分别从 6000、15500 变为 5400、12000。

## 镜头抽检与边界

另直接调用 prepareFilm 检查北台剑尖、对视、潮阵、会谷和离别。金丹苏婉宁的[堤边正面](golden-face.jpg)与[离去背影](golden-back.jpg)是画布抽帧，未当作实玩路线。部分升境造型沿用场景位移、特效与静态立绘，未另画每个手势。不改剧情条件、战斗结算、存档或声音。未遍历所有分支，未实际试听，未验收 Windows 或 Steam。

[原图与生成提示词](../../art-candidates/returning-attire-1230/README.md)
