# 坊市短差：可重复短循环的首批落地（2026-11-08）

用户提出“5–10 分钟一个短循环”，随后两次追问把目标问清楚了：短循环不能只是数值外快，**必须对进阶或剧情挑战有实际作用**；更不能“不做也能正常推进”，**主线要主动把玩家推到这些活计上**。本批因此做了两件事：一是把坊市短活做成纯数据驱动的 `src/short-loop` 域；二是把其中一桩（护车到渡口）改成郁青图角必经的一段，用剧情硬性前置把循环接进主线，另外两桩分别对准既有的心得与灵草门槛。

**边界**：当前只有坊市一处、三桩差事；这是引擎与内容的首批样例，不是全游戏短循环铺开，也没有真实浏览器连续试玩或陌生玩家时长验收。

## 短循环到底补什么

| 活计 | 补的是哪一道门 | 主线怎么用它 |
| --- | --- | --- |
| 代校药单（`ledger`） | 心得：每单 +1，补到 4 为止 | 青嶂验证需要心得 2；小周天贯通、散修识路、内门受录同样卡心得；心得无可购渠道 |
| 分拣潮药（`sort`） | 灵草 4 + 灵石 2 | 山口补给 8 灵石换 4 灵草，或直接交 `deliver` 的四株灵草；灵草也可自行寻药，但短差是一条稳定替代路径 |
| 护车到渡口（`cart`） | 渡口引路签（剧情凭据）+ 灵石 10 | `deliver` / `verify` 在拿到引路签前直接报错；郁青不交图角，青嶂关主线走不下去 |

因此三桩不是同质的外快：一桩给“能力”（心得），一桩给“资源”（灵草/灵石），一桩给“通行”（剧情凭据）。前两桩是可重复的补给循环，第三桩在拿到图角后按 `requires` 收起，不再刷。

## 为什么这样抽象

太阁立志传一类作品靠“同一份日常里可以反复接手的小事”撑起节奏。本项目原本的坊市只有主线对话与调查，玩家进入后没有可以顺手做的短活；而这些短活必须满足既有约束：

- 规则在 `src/core.ts` 侧，UI 只发命令；
- 年月由统一时间层推进，短活不能自造计时；
- 成本、风险、耗时在承诺前可见；
- 单次失败不发奖励，状态可校验、可迁移；
- 结果文案走已有的“一句结果 + 可展开经过”回执。

因此把“接活—现场选择—收工”拆成四层，内容只写数据。

## 结构与接口

| 文件 | 职责 |
| --- | --- |
| `src/short-loop/state.ts` | `ShortLoops` 持久字段（`work` / `completed` / `availableAt` / `last`）、`freshShortLoops()`、`validShortLoops(x, knownIds)` |
| `src/short-loop/content.ts` | 纯内容表：`LoopDef`、`LoopStep`、`LoopOption`、地点判定 `loopPlaces`、`placeNames`、`loopDefs`、`loopIds` |
| `src/short-loop/rules.ts` | `shortLoopQuote(s, action)` 与 `runShortLoop(input, action, id, tick)`，推进年月、结算垫付与报酬、压力失手、冷却 |
| `src/short-loop/view.ts` | 只读投影，供面板渲染当前地点可接活计与手上这一步 |
| `src/short-loop/ShortLoopBoard.vue` | 现场操作面板：活计列表、当前步骤与选项、交还、结果回执、手头资源 |

内容表字段：

```ts
interface LoopDef {
  id: string;
  place: LoopPlace;            // 地点判定，规则只认 loopPlaces
  title: string;
  brief: string;               // 接活时的一句话
  use: string;                 // 这单补的是哪一道门，面板直接显示
  requires?: (s: State) => boolean; // 剧情派工条件
  locked?: string;             // 未满足时面板上的原因
  acceptMonths: number;        // 接活本身耗时（本批为 0）
  acceptCost?: ResourceAmounts;
  steps: LoopStep[];           // 每步一个现场问题与两三个选项
  reward: ResourceAmounts;     // 全部走完才发
  bonus?: { study?: number };  // 额外心得，走既有的 4 点上限
  injuryOnFail?: boolean;      // 这类活计失手会带伤
  cooldown: number;            // 做完到下次可再做的月数
  failedAt: number;            // 压力到几算失手
  failed: string;              // 失手回执
  done: string;                // 收工回执
}
```

`LoopOption` 带 `months`、可选的 `cost`、`strain` 与一句 `line`，所以每一步都能在按钮上写清“耗时 / 压力 / 垫付”。

规则层行为：

- 接活：地点、`requires`、手头是否还有活、冷却都先查，任一不满足给出可见原因；满足后写 `work = { def, step: 0, strain: 0 }`；
- 步骤：按 `option.strain` 累加压力，达到 `failedAt` 即失手，不发奖励、不计完成次数；`injuryOnFail` 的活计另加 `伤势 +1`；
- 完成：最后一步后结算 `reward`，`bonus.study` 按 4 点上限补心得，`completed[def] + 1`，`availableAt[def] = 当月 + cooldown`；
- 交还：清空 `work`，不领工钱；
- 年月推进与其他域一致，走 `advanceMonths(..., { tick, interrupt })`；被剧情打断时回执说明“年月已记入寿元，这单仍等你回来续做”；
- 命中同一命令 id 不重放；`quote` 只在需要时计算，不消耗随机数。

## 首批内容

| id | 名目 | 两步选择 | 报酬 | 失手 |
| --- | --- | --- | --- | --- |
| `ledger` | 代校药单 | 对原签 一月 / 按前后推断 免月·压力 2；留缺文 一月 / 照常见方补 免月·压力 3 | 灵石 6、心得 1 | 压力 5，不发工钱 |
| `sort` | 分拣潮药 | 分干湿 一月 / 整筐摊开 免月·压力 2；挑霉叶 一月 / 混好叶 免月·压力 3 | 灵草 4、灵石 2 | 压力 5，不发工钱 |
| `cart` | 护车到渡口 | 加固绳索 一月 / 顺坡冲下 免月·压力 2；等牛车 一月 / 贴边挤 免月·压力 3 | 灵石 10 | 压力 5，不发工钱并 `伤势+1` |

每一步都把“稳妥多花一月”和“省月但加压力”放在同一个按钮行里；连着走两次省月，压力到 5 就失手。稳妥走完一桩是两月，走捷径是一月，玩家自己权衡工时和风险。短循环的“5–10 分钟”是现实时长，不是游戏内月份。

`ledger` 的心得是硬通货：青嶂 `verify`、小周天贯通、散修识路、内门受录都卡心得 2，而心得只能研读或这类差事获得，所以“补能力”的路线必须真的走几趟。

## 主线怎样迫使玩家去走

`src/road.ts` 的 `roadError` 与 `roadGoal` 已改成：

- `deliver` / `verify` 的第一道检查是 `shortLoops.completed.cart`，没有引路签就报“先随药车走一趟渡口，把引路签带回来”；郁青的委托接下后才派得出这趟车（`requires` 检查 `commission && !map`），拿到图角后这桩不再出现；
- `verify` 另需神识 6、心得 2，拒绝文案直接提示“校药单也能长心得”；
- `deliver` 需灵草 4，可买、可采，也可由 `sort` 产出；
- 坊市目标与接委托的回执都写明下一步是药车/引路签，不再只说“备药”。

这样“去坊市帮郁青”不再是一段可以跳过的对话：玩家必须实际做一桩短差，才能拿到图角、进青嶂关、走后面的主线；想省月就得冒压力失手与伤势，想稳就得花两月。

## 接入

- `src/world.ts`：`State.shortLoops`、`Command { type: "shortLoop", action }`、dispatch 分支、`validWorldState` 的 `version >= 61` 校验、`base()`/`lift()`/`normalize()` 与迁移；
- `SAVE_VERSION` 60 → 61：v60 旧档克隆后补 `freshShortLoops()`，v59 及更早沿用原有迁移链；
- `src/road.ts`：`deliver` / `verify` 的引路签前置、`roadGoal` 与接委托回执；
- `src/RoadPanel.vue`：坊市现场新增“坊市里的活计”热点，`active === 'work'` 时在同一操作区渲染面板；
- `src/scene2d/RoadWorld.vue`：坊市落点表补 `work`；
- `src/action-diagnostics.ts`：被拒绝时用 `shortLoopQuote` 给出原因；
- `tools/`：`expedition-simulation`、`mist-checkpoint`、`road-preview`、`substitute-playtest` 在交货前补走一趟药车；`expedition-simulation` 在渡口来约落在进山前后时先应约再继续原操作（脚本玩家行为，不改规则）。

## 验证

- `tests/short-loop.test.ts`：9 项——接活/两步/领酬、省月与心得上限、护车失手带伤与账房失手不带伤、压力到五失手、地点/手头/步骤/冷却的错误文案、委托前置与锁定、交还、命令幂等与视图只读、v60 → v61 迁移、存档校验拒绝；
- `tests/short-loop-ui.test.ts`：3 项——坊市热点与三桩可见（含“用途 ·”“压力到 5 即失手”“报酬 灵石 6 · 心得 +1”）、步骤提示与选项与交还的意图、收工回执一句结果；
- `tests/road.test.ts`：补充引路签前置与 `verify` 的灵草/神识路线，原有青嶂流程改为先走药车；
- 受影响的开场与远征夹具同步：`expedition-simulation` 在渡口来约落月时先应约再续原操作；`growth-six-ui` 的两项修行界面样例把旧约放到“已相识”，避免月三事件抢占“修为已满”的暂停原因；`expedition-styles` 的 180 组重放预算从 120 秒上调到 180 秒；
- `npm run typecheck`、`npm run build` 通过；
- `npm test`：254 文件、1635 项全通过（本机约 288 秒）。此前一次与构建并发的全量跑出现 4 项 180 秒超时，均为与本批无关的会谷/金丹 UI 用例；空载复跑同一批 39 项 29 秒通过，随后单独全量 254/254 通过。不得把这次本机结果当作真实浏览器或 Windows/Steam 验收。

## 未做

- 只有坊市一处，其他地点若要接入只需补 `loopPlaces` 与内容表，但本批没有第二处样例；
- 没有短活专属立绘、音效或逐帧演出，沿用现场热点与回执；
- 不设每日次数上限以外的额外门槛，也不改修行、经济与晋升的既有数值；
- 未做真实浏览器点击、不同窗口比例或 Windows/Steam 验收，也不能据此宣称首玩时长已经达标。
