# 高阶功法、御器与自动斗法实测

2026-12-30。范围为男主分卷的金丹、元婴交锋。参见[整合设计](../../unified-design.md)、[引擎边界](../../combat-module.md)及[构筑专项测试](../../../tests/late-builds.test.ts)。

## 四轮从建角到飞升

每轮重新构建，用无头 Chrome 和 Playwright 在建角界面输入三个种子。从十四岁开始，点选剧情、修行、行装与传承，交锋用游戏的自动斗法。到结局后刷新，点「继续游戏」再核对飞升场景。听松用 1366×768，归元用 1280×720，长春用 1600×900。使用加速演出与减少动态效果。

1. 接通分门研修、御器后手、灵契和选招。用听松配剑匣、归元配鼓、长春配幡，检查早期铸宝能否在后续交锋兑现。保留[首轮常规](round1.csv)和[首轮铸宝](round1-forge.csv)规则对照。听松铸匣后六档合计仍有 66 败。
2. 复查功法的使用条件、蓄势与收尾。在传承外也走行装、洞府、集市和机缘，检查恢复主修、造书房、换取上品与研修。拿到第四式要付出时间与资源，不能把铸宝或飞升视为已经学全。
3. 换成听松配鼓、归元配幡、长春配匣。复查隐藏来招、战报和归属。长春首次在洞府会客席寻找药园操作时脚本中断。补点「查看全府」，同种子从建角重跑，中断局不计入。连续画面发现[辨影时整张动作图被一起画出](before-cast.jpg)。
4. 修正男主功法动作的分帧显示，回到首轮搭配并更换种子。核对敌招、实际伤害、立足点和下一合操作。兼容同期洞府改动，复查 v184 之后读档保留原门归属。

12 个种子均飞升并成功重读。高阶战果记录 364 胜、113 败。末轮听松 327 岁结婴、625 岁飞升，归元 470 / 837，长春 312 / 623。第三轮长春换剑匣后 18 败，比其余三轮多，单局同时换了种子和路线。第四轮长春另复跑一次同一种子，只按一档统计。

| 末轮 | 施法 | 下一合或后续画面 | 刷新继续 |
| --- | --- | --- | --- |
| 听松 | [出手](blade-cast.jpg) | [后续](blade-next.jpg) | [飞升](reload-0.jpg) |
| 归元 | [出手](breath-cast.jpg) | [后续](breath-next.jpg) | [飞升](reload-1.jpg) |
| 长春 | [出手](spring-cast.jpg) | [后续](spring-next.jpg) | [飞升](reload-2.jpg) |

[逐档记录](journeys.csv)包含种子、结婴与飞升年龄、高阶战果、研修次数和铸宝。[构筑操作节选](build-actions.csv)及[战报节选](reactions.csv)可按种子核对。[铸宝界面](forge.jpg)和[研修界面](study.jpg)保留当时可选的动作。wins 和 losses 按高阶交锋结果中的「败。」区分。release 是页面观察到的该灵契发动提示次数，受渲染和采样影响。audio 与 duplicates 只查抽样时同源非零音量媒体的重复情况。没有逐段试听、全手动通关、陌生玩家或 Windows / Steam 验收。

## 同种子换构筑

[对照脚本](compare.ts)用正式命令从头推进，每组固定六个种子、三门主修。每档必须飞升才出行。下表为每门六档金丹以后的累计败场，包括重试。各列由 [standard](standard.csv)、[forge](forge.csv)、[mix1](mix1.csv)、[mix2](mix2.csv) 按实际铸宝重新排列。选择不同会改变后续经济、遭遇与年岁，整局数据不能单独证明某招的强度。同敌、同种子换招与存档边界另见[长线测试](../../../tests/high-long-road.test.ts)和构筑专项测试。

| 主修 | [改动前](base.csv) | 常规未铸新宝 | 藏锋剑匣 | 沉江鼓 | 返魂幡 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 听松 | 64 | 56 | 54 | 63 | 41 |
| 归元 | 33 | 34 | 29 | 25 | 19 |
| 长春 | 68 | 57 | 53 | 45 | 33 |

- 常规路线合计 165 → 147 败，归元多一败。按每档已留式器物数加总为 25 → 38，不能算成 38 种招式。
- 九种组合共 54 档，每档都观察到新灵契发动。返魂幡三门败场都最少，听松用剑匣的交锋回合较少（1026 对 1030）。听松配鼓在这条主动抢攻路线里收益弱，不能据此给所有玩家指定一套固定配法。
- [专求第四式](master.csv)另跑 18 档，优先争取秘法、建书房和筹上品。全数练满并在实战中用出第四式，变更后的战报共记录 65 次，败场合计 126。常规、三组铸宝及专修合计 90 条最终规则路线，复用六个种子。改动前和首轮数据另列。
- [旧档重读](reload.csv)为 v183 的三主修各四个节点。迁至 v185 并再读，原档没有高阶研修，不补进度。有研修的转修、换回、极品支出、一次性秘法归属、灵契互斥和战中蓄力重读另用测试构造状态核验。

## 复核

项目根目录运行。基线取 8535f6a4 当时的规则。下列命令运行工作区当前版本。后续剧情、洞府及经济变化可能改变整局结果。

```sh
out=$(mktemp -d)
node_modules/.bin/esbuild docs/verification/builds-1230/compare.ts --platform=node --bundle --outfile="$out/compare.cjs"
node "$out/compare.cjs" standard
node "$out/compare.cjs" forge
node "$out/compare.cjs" forge 1
node "$out/compare.cjs" forge 2
node "$out/compare.cjs" master
```

按[此前浏览器步骤](../priority-1229/README.md)复制六个目录的脚本到临时目录。跳过该文的补丁和运行步骤，改用以下命令。需安装 Chrome、能从 NODE_PATH 加载 Playwright，GAME_URL 指向已启动的游戏。两个补丁应依次应用。ROUND 取 0 至 3 对应四轮，最终脚本包含洞府返回全府的操作。

```sh
patch -d "$out/ui" -p1 < docs/verification/balance-1230/browser.patch
patch -d "$out/ui" -p1 < docs/verification/builds-1230/browser.patch
export HIGH=1 PATHS=1 LIVES=1 GAME_URL=http://127.0.0.1:5173 ROUND=3
for i in 0 1 2; do
  node "$out/ui/second-volume-1228/auto-browser.cjs" "$out/test$i" "$i"
done
```
