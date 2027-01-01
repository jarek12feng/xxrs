# 五卷斗法与换装核对 · 2027-01-01

按[五卷剧情](../../story/README.md)划分。卷四与卷五同属元婴，以旧闸之后的场景交接分卷。角色衣装按本人经历和境界取图，单场的招势强度另计。例如北台样本 45 中，主角已是元婴，贺崇依然是金丹。

## 检查方法

- 规则层用[卷一](../first-volume-1228/play.ts)、[卷二](../second-volume-1228/play.ts)和[后三卷](../high-1229/play.ts)的正式命令新建角色。听松剑经 7142、归元息 1937、长春诀 5123，前两卷选 give，后续选 fair，斗法用自动，三条都到飞升。末月分别为 9916、8978、8345。已包含俞枭持刀战和三关，未据此判断难度是否适宜。
- 代码清点覆盖[卷一敌情](../../../src/first-volume/encounters.ts)、[卷二对手](../../../src/second-volume/opponents.ts)、后三卷的分支出战点及[竞宝](../../../src/economy/peers/contests.ts)、[历练](../../../src/economy/ventures.ts)。同一地点会因角色是否健在、先前选择或挑战对象改变，不按配置条数统计战斗场数。
- 本机 Chrome 1280×720，隔离存档。按境界、入口、对手、服装取了 65 组路线样本，另取 11 组分支和 4 组法宝回合。每组载入后看交锋前画面，鼠标或键盘选招并看结果。部分招式在动画中途暂停取帧再恢复，排查朝向、站位、出手和遮挡。需要确认的危险招式另用辨影复验。表中 80 个样本含同一战的不同回合，各卷依次为 13、21、22、16、8 组。
- 记录人物取图的文件名。出手时有匹配衣装的四帧图集就用图集，否则保留本境立绘，以武器、术法与姿势反馈动作。法宝栏写配备，是否发动看本回合结算。卷一按剧情预设招势与公共规则交锋，青衣人按拂袖断阶试招。没有给两者另加独立灵力池。渡劫、解阵和无人镇守的异象沿用原机制。
- [人物出招](group.jpg)、[北台与天外](group2.jpg)、[妖兽、阵势及其余交锋](group3.jpg)、[破契、回灯与法宝回合](results.jpg)为分批取帧，其间修过隐招刀光、反馈和条件招式，下方单张为复验画面。未逐一跑完所有日期、存亡组合、竞宝及秘境分支，未验原生窗口或实际试听。

## 复验要点

- 卷一交锋动作在结算前播放。退战和重载不会补播上一合。
- 卷二罗砺的护舟刀诀按赤葫与双飞刀表现。叶照失钉后只出六钉，苏婉宁的镜中双月、裴逐风的第四剑及贺崇的照月锋与各自的剧情条件相连。
- 卷三古渡[俞枭刀背三纹](act28.jpg)接入实时评分，已经身故时仍只留断刀余念。顾沧遥改为举铃引浪。[秦照晚金丹](act171.jpg)和[元婴](act181.jpg)在不同场合施展听雪，[战报](after181.jpg)可核对本回合的翻腕回刀、破招和法宝。
- 卷四[阙行舟以剑争晶](act146.jpg)，[阮芷执灯复演末剑](act92.jpg)。卷五[青衣人拂袖断阶](act77.jpg)保留蓄势和反制。
- v201 只给旧档已经打响的俞枭战标记兼容，战毕或撤退清除。未开始的对局用新规则。旧档先校验，迁移不改原对象。保留旧档按随机数给招的连招反例，另用新档验证三种主修面对新版俞枭时随机数不能直接指定他的出招。

## 卷一　少年初入仙门

| 样本 | 场景或入口 | 入场时界面与回合 | 人物衣装来源 | 功法与法宝或机制 |
| --- | --- | --- | --- | --- |
| 0 | pei | 裴逐风 · 1合 | peizhufeng-step | 卷一招势 |
| 1 | gong | 巩砚 · 1合 | gongyan-step | 卷一招势 |
| 2 | marten | 逐香灵貂 · 1合 | — | 场景交锋 |
| 3 | badger | 赤背岩獾 · 1合 | — | 场景交锋 |
| 4 | yan | 严策 · 1合 | shen-li-v1 | 卷一招势 |
| 5 | snake | 青鳞蟒 · 1合 | — | 场景交锋 |
| 6 | smith | 裴逐风 · 1合 | peizhufeng-step | 卷一招势 |
| 7 | copper | 兕面铜卫 · 1合 | — | 场景交锋 |
| 8 | duan | 段厉 · 1合 | raider | 卷一招势 |
| 9 | idol | 巡廊石傀 · 1合 | — | 场景交锋 |
| 10 | lord | 守台石傀 · 1合 | — | 场景交锋 |
| 11 | race | 严策 · 1合 | shen-li-v1 | 卷一招势 |
| 12 | spider | 守芝灵兽 · 1合 | — | 场景交锋 |

## 卷二　初露锋芒

| 样本 | 场景或入口 | 入场时界面与回合 | 人物衣装来源 | 功法与法宝或机制 |
| --- | --- | --- | --- | --- |
| 13 | spring/cliff | 守匣剑魄 · 1合 | — | 场景交锋 |
| 14 | well/well | 人面渊魈 · 1合 | — | 场景交锋 |
| 15 | trial/trial | 守简使 · 1合 | — | 场景交锋 |
| 16 | seal/gate | 祝庭 · 1合 | chengyuan-envoy-v1 | 封府印／锁江图 |
| 17 | fire/fire | 吞毒炉蟾 · 1合 | — | 场景交锋 |
| 18 | snow/snow | 霜角鹿 · 1合 | — | 场景交锋 |
| 19 | outer/seal | 照玄阵眼 · 1合 | — | 场景交锋 |
| 20 | escape/escape | 逆流 · 1合 | — | 场景交锋 |
| 21 | cliff/gateflow | 执锚鼍将 · 1合 | — | 场景交锋 |
| 22 | pool/moon | 衔月灵虺 · 1合 | — | 场景交锋 |
| 23 | ring/pei | 裴逐风 · 1合 | pei-foundation-step | 疾剑连攻／追风剑穗 |
| 24 | garden/wood | 护根木鹿 · 1合 | — | 场景交锋 |
| 25 | stable/pulse | 回脉劫 · 1合 | — | 场景交锋 |
| 26 | flow/flow | 长风归流 · 1合 | — | 场景交锋 |
| 56 | spring/wind | 回风阵 · 1合 | — | 场景交锋 |
| 57 | frontier/frontier | 踏罡彪 · 1合 | — | 场景交锋 |
| 58 | ring/ye | 叶照 · 1合 | ye-zhao-field-v1 | 七钉镇元诀／定潮钉 |
| 59 | ring/final | 贺崇 · 1合 | he-chong-combat | 截潮剑经／沉月剑 |
| 61 | spring/root | 玄鳞螈 · 1合 | — | 场景交锋 |
| 62 | estate/estate | 玄鳞螈 · 1合 | — | 场景交锋 |
| 63 | ring/guard | 罗砺 · 1合 | luo-foundation | 护舟刀诀／赤葫双飞刀 |

## 卷三　恩怨未了

| 样本 | 场景或入口 | 入场时界面与回合 | 人物衣装来源 | 功法与法宝或机制 |
| --- | --- | --- | --- | --- |
| 27 | chase/chase | 窃阵云鹤 · 1合 | — | 场景交锋 |
| 28 | blood/blood | 俞枭 · 1合 | xiao-golden | 逆水刀诀／三纹逆水刀 |
| 29 | shell/crab | 镇潮铜蟹 · 1合 | — | 场景交锋 |
| 30 | forge/shell | 内府守枢鳞蛟 · 1合 | — | 场景交锋 |
| 31 | ford/wake | 衔月灵虺 · 1合 | — | 场景交锋 |
| 32 | contest/contest | 叶问苓 · 1合 | ye-golden | 引潮诀／凝露盘 |
| 33 | contest/contest | 贺崇 · 1合 | he-golden-ready | 截潮剑经／沉月剑 |
| 34 | champion/champion | 顾沧遥 · 1合 | gu-golden | 卸潮掌法／镇堤潮铃 |
| 35 | ambush/ambush | 抱珠蜃母 · 1合 | — | 场景交锋 |
| 36 | rescue/mirror | 鸦面铁判 · 1合 | — | 场景交锋 |
| 37 | bell/bell | 三应铜钟 · 1合 | — | 场景交锋 |
| 38 | he/he | 贺崇 · 1合 | he-golden-ready | 截潮剑经／沉月剑 |
| 39 | lotusDuel/dew | 苏婉宁 · 1合 | su-golden-ready | 观澜诀／照水盘 |
| 40 | seals/seals | 六印阵 · 1合 | — | 场景交锋 |
| 41 | test/test | 试雷阵 · 1合 | — | 场景交锋 |
| 42 | storm1/storm1 | 雷劫 · 1合 | — | 渡劫 |
| 43 | storm2/storm2 | 雷劫 · 1合 | — | 渡劫 |
| 44 | storm3/storm3 | 雷劫 · 1合 | — | 渡劫 |
| 64 | pool/pool | 吞毒炉蟾 · 1合 | — | 场景交锋 |
| 71 | cross/qin | 秦照晚 · 1合 | qin-golden-ready | 逆水刀诀／听雪 |
| 91 | assay/breakPact | 韩砺舟 · 1合 | han-lizhou | 伏潮刀法／压浪铁镡 |
| 171 | cross/qin | 秦照晚 · 2合 | qin-golden-ready | 逆水刀诀／听雪 |

## 卷四　人间绝顶

| 样本 | 场景或入口 | 入场时界面与回合 | 人物衣装来源 | 功法与法宝或机制 |
| --- | --- | --- | --- | --- |
| 45 | north/north | 贺崇 · 1合 | he-golden-ready | 截潮剑经／沉月剑 |
| 46 | forgeLand/star | 阙行舟 · 1合 | que-nascent | 藏锋诀／双鸣剑 |
| 47 | stele/raceMap | 苏婉宁 · 1合 | su-nascent-ready | 观澜诀／照水盘 |
| 48 | twoPlaces/domain | 双岸雷潮 · 1合 | — | 场景交锋 |
| 49 | keys/marrow | 纪闻霜 · 1合 | ji-nascent | 截霜剑意／照雪剑 |
| 50 | echoSky/fourth | 界外身 · 1合 | — | 场景交锋 |
| 51 | summit/stone | 守闸印灵 · 1合 | — | 场景交锋 |
| 60 | summit/stone | 沈渡虚 · 1合 | shen-nascent | 裂界真诀／五桩界印 |
| 81 | north/practiceCut | 秦照晚 · 1合 | qin-nascent-ready | 逆水刀诀／听雪 |
| 85 | valley/vein | 纪闻霜 · 1合 | ji-nascent | 截霜剑意／照雪剑 |
| 86 | north/pledgeBlades | 贺崇 · 1合 | he-golden-ready | 截潮剑经／沉月剑 |
| 87 | north/blindSide | 贺崇 · 1合 | he-golden-ready | 截潮剑经／沉月剑 |
| 92 | reckoning/rematch | 阮芷 · 1合 | ruan-golden-ready | 照影剑诀／双芯灯 |
| 146 | forgeLand/star | 阙行舟 · 3合 | que-nascent | 藏锋诀／双鸣剑 |
| 160 | summit/stone | 沈渡虚 · 7合 | shen-nascent | 裂界真诀／五桩界印 |
| 181 | north/practiceCut | 秦照晚 · 2合 | qin-nascent-ready | 逆水刀诀／听雪 |

## 卷五　天地之外

| 样本 | 场景或入口 | 入场时界面与回合 | 人物衣装来源 | 功法与法宝或机制 |
| --- | --- | --- | --- | --- |
| 52 | half/testSky | 小界心魔 · 1合 | — | 场景交锋 |
| 53 | split/split | 裂界关 · 1合 | — | 场景交锋 |
| 54 | protect/protect | 护婴关 · 1合 | — | 场景交锋 |
| 55 | mark/mark | 定标关 · 1合 | — | 场景交锋 |
| 72 | gate/inverted | 界外身 · 1合 | — | 场景交锋 |
| 74 | gate/bone | 界外身 · 1合 | — | 场景交锋 |
| 75 | gate/spine | 劫海雷蛟 · 1合 | — | 场景交锋 |
| 77 | gate/threshold | 青衣人 · 1合 | wen-xu-v1 | 拂袖断阶 |
