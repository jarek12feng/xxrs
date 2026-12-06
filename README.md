# 青玄行记

本地单机修仙游戏。从药乡入道，以同一角色习功法、炼器物、探秘境，亲手争取每次突破的机缘。筑基后御剑远行，凝丹后穿云壁赴外海，直至在天门前决定此生去留。

- **Windows 免费试玩候选版**覆盖听松入道、炼气历练、筑基，以及首次御剑远行落地。可从结尾导出存档，再到完整构建的「备份与迁移」导入，继续同一角色。
- **完整本地构建**接续筑基行旅、金丹外海和元婴人界终章，有留界、失门传法与飞升三种结局。苏婉宁有自己的修行、勘潮和去留，同行、恋爱与结契由玩家选择。

应用版本 `0.15.1`，规则存档版本 `84`。

- [项目最新情况与后续重点](docs/project-status.md)
- [主线总纲](docs/mainline.md) · [世界观与剧情目录](docs/narrative/README.md)
- [开发约束](AGENTS.md) · [场景与修行时间约束](docs/scene-and-time-contract.md)

## 完整本地构建的体验

- **一生持续成长**：炼气、筑基、金丹、元婴逐段推进；突破需要准备、历练与实际挑战。寿尽可读档或新建独立人物，新人生不继承前世奖励。
- **自选修行方式**：功法、技艺后天学习并可兼修；入宗可选，散修保留成长渠道。剑、医等构筑共用境界主线，以准备和战斗解法产生差异。
- **身处场景行动**：在现场接近人物、器物与道路，展开局部操作。局部走动不扣年月，长途旅行和闭关按规则结算；地图随亲历与能力渐进展开。
- **成长所得有用途**：沉井传承、分念诀、栖尘戒、灵器重铸、法宝温养与出战能力用于后续挑战；复杂提示默认折叠，成本、风险和硬性条件保持可见。
- **人物与世界延续**：苏婉宁相识、同行、分别、重逢与双向接应；恋爱与结契自愿。传讯、拍卖会期、少量人物独立里程碑、旧地回应与周期遗迹已接入。
- **自主准备生活**：晴川药庄可制药、护运、合作求教或直接购买；所学封药手法用于两类合作。物资可用于自炼护寒、雪线取髓及返庄补给，不增加晋升前置。
- **坊市短差**：可接代校药单、分拣潮药与护车到渡口三桩短活；前两桩补心得与灵草，护车是可选的高收益取签/盘缠路线，不再卡图角。耗时、垫付与失手压力在承接前可见，稳妥多花月，省月要垫灵石并累积跨活计的疲累，疲累每过一月自愈一点。
- **有代价的挑战**：普通试炼可伤退恢复；部分危险秘境和正式天劫有明确致命风险、招式预警与撤离选择。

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
| `src/qi-journey/`、`src/foundation-journey/`、`src/golden-story/`、`src/nascent-soul/` | 分阶段成长与剧情 |
| `src/equipment/`、`src/workshop/`、`src/spirit/`、`src/estate-life/` | 装备、制作、炼神与药庄合作 |
| `src/short-loop/` | 坊市短差的规则、内容表与现场面板 |
| `src/wayfaring/`、`src/correspondence/`、`src/world-evolution/`、`src/world-events/` | 旅行、通信、日程与事实投影 |
| `src/presentation/actor-action/`、`src/scene2d/` | 共享行动表现、场景与渲染适配 |
| `src/save.ts`、`src/save-version.ts` | 本地保存及版本保护 |
| `src/App.vue` | 界面组合与命令调度 |
| `tests/`、`docs/` | 回归测试、设计、实施及实际验收记录 |

规则层不依赖 Vue 或浏览器 API；界面通过命令更新状态，随机行为只使用存档种子。表现动画不得推进年月或代替规则结算。

旧版轮回、v0.12/v0.13介绍和旧验收数字已移到 [历史 README](README-legacy.md)，不再作为当前规则入口。
