# 青玄行记

本地单机修仙游戏。从药乡入道，以同一角色习功法、炼器物、探秘境，亲手争取每次突破的机缘。筑基后御剑远行，凝丹后穿云壁赴外海，直至在天门前决定此生去留。

- **Windows 免费试玩候选版**覆盖听松入道、炼气历练、筑基，以及首次御剑远行落地。可从结尾导出存档，再到完整构建的「备份与迁移」导入，继续同一角色。
- **完整本地构建**从试剑坡接续到金丹外海、元婴定域和天门。可以留界立传、归山授道或踏过天门。

应用与存档版本分别见 [package.json](package.json) 和 [存档版本](src/save-version.ts)。

- [项目最新情况与后续重点](docs/project-status.md)
- [男主五卷实际剧情](docs/story/README.md) · [视听演出清单](docs/story/cinema.md)
- [主线总纲](docs/mainline.md) · [早期世界观与剧情设计](docs/narrative/README.md)
- [开发约束](AGENTS.md) · [场景与修行时间约束](docs/scene-and-time-contract.md)

## 完整本地构建的体验

- **一生持续成长**：炼气、筑基、金丹、元婴逐段推进；突破需要准备、历练与实际挑战。寿尽可读档或新建独立人物，新人生不继承前世奖励。
- **自选修行方式**：功法、技艺后天学习并可兼修；入宗可选，散修保留成长渠道。剑、医等构筑共用境界主线，以准备和战斗解法产生差异。
- **身处场景行动**：在现场接近人物、器物与道路，展开局部操作。局部走动不扣年月，长途旅行和闭关按规则结算；地图随亲历与能力渐进展开。
- **青嶂关与旧人**　炼气遇巩砚，石涧失札可追段厉。筑基后能飞越险弯，也可回看当年的索与车。
- **机缘与取舍**　无名渡沉井传法，断潮、论道与结契各有选择。金丹后归山见旧印，出海争凝婴机缘。元婴可分念争宝，亲证两地后定域。
- **去留由己**　苏婉宁与秦照晚各有道途。道侣能否同行要看双方准备，独行也能过三关。

以上是有限场景与规则的实际接入，不是全世界 NPC 自动模拟或完整开放世界。场景行走、动作与音效已有覆盖，尚非全角色、全关卡逐帧演出。

## 启动与验证

技术栈：Vue 3、TypeScript、Pinia、Vite；部分二维场景使用 Phaser，桌面包装使用 Electron。需要 Node.js 22 LTS（22.12+）；版本以 `.nvmrc` 为准，CI 与本地使用同一版本。

```sh
npm ci
npm run dev
```

打开终端显示的本地网址。生产构建输出到 `dist/`，可由静态服务器托管。

日常改动可先运行 `npm run test:changed`，按当前工作区的变更和模块依赖选择用例。检查已提交的分支差异可运行 `npm run test:changed -- origin/main`。只改样式或素材时，另在游戏现场检查遮挡和点击范围。

提交前运行全量回归与构建。

```sh
npm test
npm run typecheck
npm run build
git diff --check
```

完整回归中的长路线测试需要项目配置的较长预算（`testTimeout: 180000`）。不要再用 CLI 把它覆盖成更短的值；近期完整验证使用：

```sh
npm test -- --maxWorkers=2
```

PR 与 `main` 的 push 会自动运行类型检查、全量测试和构建（`.github/workflows/ci.yml`）；Windows 安装与启动冒烟仍放在候选发布阶段的手动流程。

各构建的测试、浏览器实玩和桌面验收范围见 [开发日志](docs/agent-log.md)。

## 存档与本地运行

- 存档保存在当前来源的 IndexedDB，支持导入、导出和快照恢复；重要进度请定期导出。
- 更换协议、域名、端口、浏览器或设备后，原存档可能不可见；清理网站数据会删除本地保存。
- 未知未来版本或损坏存档不会被直接降级覆盖。迁移按各版本规则保守处理，不补造旧剧情或奖励；历史版本细节见专题记录。
- 请只在一个标签页游玩。切后台暂停自动行动，没有现实离线收益；运行时没有账号、云存档或后端。

## PC 与试玩包

优先桌面 16:9、鼠标和键盘体验，窄屏为兼容适配。Steam 是目标平台，尚未完成 Windows/Steam 发布验收。

```sh
npm run desktop
npm run test:desktop
npm run package:win
npm run package:playtest
```

`package:win` 生成 Windows x64 Demo 候选包，`package:playtest` 生成完整内容的网页开发试玩包。安装、验收范围与存档迁移见 [Windows 试玩说明](docs/windows-demo.md)。

## 开发接手

先读 [AGENTS.md](AGENTS.md)、[项目状态](docs/project-status.md)、[主线总纲](docs/mainline.md)，再按任务阅读 [成长循环](docs/progression-loop-contract.md)、[场景与时间](docs/scene-and-time-contract.md) 和对应专题实施记录；带日期的实施与验证记录见 [开发日志](docs/agent-log.md)。

| 位置 | 职责 |
| --- | --- |
| `src/core.ts` | 纯 TypeScript 规则公开入口 |
| `src/world.ts`、`src/chapter.ts` | 状态与命令整合、校验和迁移；新业务优先放入领域模块 |
| `src/first-volume/`、`src/second-volume/`、`src/high-realms/` | 男主五卷现场、选择与结局 |
| `src/equipment/`、`src/workshop/`、`src/spirit/`、`src/estate-life/` | 装备、制作、炼神与药庄合作 |
| `src/short-loop/` | 坊市短差的规则、内容表与现场面板 |
| `src/wayfaring/`、`src/correspondence/`、`src/world-evolution/`、`src/world-events/` | 旅行、通信、日程与事实投影 |
| `src/presentation/actor-action/`、`src/scene2d/` | 共享行动表现、场景与渲染适配 |
| `src/save.ts`、`src/save-version.ts` | 本地保存及版本保护 |
| `src/App.vue` | 界面组合与命令调度 |
| `tests/`、`docs/` | 回归测试、设计、实施及实际验收记录 |

规则层不依赖 Vue 或浏览器 API；界面通过命令更新状态，随机行为只使用存档种子。表现动画不得推进年月或代替规则结算。

旧版轮回、v0.12/v0.13介绍和旧验收数字已移到 [历史 README](README-legacy.md)，不再作为当前规则入口。
