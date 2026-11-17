# 事件与现场交谈接入（2026-11-17）

范围：EventScene、SocialPanel、OccasionScene，以及只读 event-speech/social-conversation 投影和礼庭、赛后回应文案。未改变规则、资源、年月、存档或命令。

- EventScene 使用明确作者提供的 speaker + speechTurns；chapter 六种事件、同伴六种现场交流逐项编写，未从叙事或头衔推断说话人。独行过阵、独入遗府无陆迟对白。叙事可通过“查看经过”展开；代价与剧情选择一直留在操作区，渐显和跳过不触发选择。
- SocialPanel 只有已认识且在场的同伴使用现场问候，苏婉宁谈图与道路、尹照川谈旧阵和铜线。人物头衔不再作为口语；纪念物、书信、联系人记录不伪装成实时对话。
- OccasionScene 共餐、大典和赛后交谈统一逐字呈现、即时更换问题和跳过；保留 Escape 退出、模态焦点约束，Tab 从问题按钮开始，也可访问对白控制。
- 大典旧友回应区分两个人物的具体打算，赛后顾沧遥、纪闻霜、程砚舟、叶问苓分别以堤务、剑路、阵图、潮图回应，避免四人共用祝愿式套话。
- ExpeditionResolution 为事后结算与回顾，包含混合说话人与叙述，保持记录展示。

验证：npm test -- tests/event-dialogue-rollout.test.ts tests/event-scene-ui.test.ts tests/occasion-scene-ui.test.ts tests/occasion-conversations.test.ts，4 文件 21 项通过。git diff --check 通过（现有文件的行尾提示不属于错误）。新增测试验证对白切换/跳过不选择选项、不禁用代价按钮、场景切换重置及卸载清理、人物归属与独行排除。Vue 首次挂载有 3000ms devtools 探测定时器，测试仅核对对白定时器句柄均清除。

边界：本分工未执行全量测试/构建，未完成浏览器视觉验收；暗色控件与系统语速设置由主会话共用组件提供。正文展开是可选查阅，仍可能同时看到其原始对白，用于保留完整事件记录。
