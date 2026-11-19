# 全游戏场景与分支实玩验收清单

初盘基线为 2026-11-19 本地 `main@31d2ddd`，其后的 P0 实玩和修复复验已更新到原编号。清单按玩家能够走到的结果统计。

## 还剩多少

共 **323 项验收**。已实玩通过 **263**；只有自动测试 **54**；还没走 **5**；已确认待修 **1**。仍需实玩 **59**，另有 **1** 项需修后复验，共 **60 项未关闭**。

| 按哪一类先做 | 只有自动测试 | 还没走 | 已确认待修 | 未关闭 |
|---|---:|---:|---:|---:|
| P0 · 晋阶、终局、异常中断或存档可能卡进度 | 0 | 0 | 0 | 0 |
| P1 · 影响资源、机会、出战能力或分支去向 | 52 | 5 | 0 | 57 |
| P2 · 人物表达与现场可读性 | 2 | 0 | 1 | 3 |

本轮 16 个 P0 编号均已核实。N22 原列“引航中寿尽”，正式入口会在余寿不足或刚好够用时拒绝启程，已按实际门槛改写。N23 的强制中断用通过校验的合成边界档触发，正常元婴档另走到信、主动停舟和续渡。P0 已无待走项。

## 计数和判定

- 一行对应一个可交付的操作与结果。改变晋升门槛、永久选择、物品归属、收支、致死／可退、重载续行的分歧单列。同一结果里的走路、对话、领物连续操作合为一行。重复轮次、所有随机种子、纯外观搭配、同一路上所有分辨率组合不相乘。
- **已实玩通过**有可定位的浏览器／桌面游戏操作和结果，沿用链接记录当时验证到的范围。正常档、公开命令检查点、兼容档和独立正式组件都可提供证据；组件只能证明其局部操作，检查点之前的经历不计。同档连续性另有专行时按该行判。历史通过不表示本次重新跑过。
- **只有自动测试**指该结果查到规则／组件用例，未找到对应人工或代理操作记录。测试可以用回调模拟寿尽或中断。**还没走**指未找到能覆盖整条所列操作链的证据，局部步骤可能已测。两项均为证据状态，欢迎以更早的具体操作记录纠正。
- **已确认待修**需要本基线的复现或能追溯的当前缺陷。原报告的旧问题须查后续修复，计划、源码存在、截图文件数、模拟矩阵、单纯到访地点都不足以判定某个结局已通过。

五个维度随每行一起验收：同场背景、物件和衣冠画风；人物在场、朝向和落脚；操作层级与遮挡；点击后耗月、损益、成长和读档；对白与提示能否由玩家理解。历史报告有些只核了规则兑现或局部 UI，按行中所写结果销项；没有逐帧重审旧图。通过条件是从正式入口或注明的检查点完成所列动作、观察实际结果；涉钱、物或晋阶时对照前后存档，有取消、重复领取、失败或中断时再刷新一次。

## 按区域复核

| 区域 | 已实玩通过 | 只有自动测试 | 还没走 | 已确认待修 | 未关闭 |
|---|---:|---:|---:|---:|---:|
| 序章、师承与山下旧路 | 26 | 1 | 0 | 0 | 1 |
| 炼气、成长与宗门 | 34 | 5 | 0 | 0 | 5 |
| 筑基主线、三路取材、家事 | 64 | 17 | 3 | 1 | 21 |
| 金丹古渡、会谷与离照 | 53 | 8 | 1 | 0 | 9 |
| 凝婴、礼庭与护渡 | 29 | 5 | 0 | 0 | 5 |
| 器物、药材、炉房、拍卖与神识 | 28 | 4 | 1 | 0 | 5 |
| 连续游历、世界日程、信件、终局与存读档 | 29 | 14 | 0 | 0 | 14 |

## 逐项清单

按未关闭的 P0、P1、P2 在前，已有实玩证据在后排序。编号在同一区域内唯一。证据列的“测试”可定位具体规则，“入口／边界”用于安排缺证据的实走。

| 编号 | 顺序 | 状态 | 场景、操作与核对结果 | 证据 |
|---|---|---|---|---|
| O19 | P1 | 只有自动测试 | 回春谷改先追笔记，结案后重读文献，核对所得与在场人物 | [测试](../tests/exploration-closure-ui.test.ts) |
| Q25 | P1 | 只有自动测试 | 药窟札记分抄，在内府核实际加成 | [测试](../tests/qi-narrative.test.ts) |
| Q26 | P1 | 只有自动测试 | 留下札记，在内府核不加伤 | [测试](../tests/qi-narrative.test.ts) |
| Q30 | P1 | 只有自动测试 | 独占札记后请人护送脱身，查核心药法及额外收益 | [测试](../tests/qi-narrative.test.ts) |
| Q31 | P1 | 只有自动测试 | 药窟药液应用当月来信打断，事件处理后再投入药材，核是否重复扣费 | [测试](../tests/qi-narrative.test.ts) |
| Q39 | P1 | 只有自动测试 | 亲手筹炼筑基丹改走委托，工期没完遇事，核主药只在成功时扣 | [测试](../tests/qi-cultivation-rework.test.ts) |
| F41 | P1 | 只有自动测试 | 让宝补偿或寄来补给遇库存上限，腾出空间再领，确认只结算一次 | [测试](../tests/secret-pact.test.ts) |
| F46 | P1 | 只有自动测试 | 错过本届，回山再领下届邀约 | [测试](../tests/sect-contest.test.ts) |
| F47 | P1 | 只有自动测试 | 跨届追平原成绩，领奖防重，再提高名次只补差额 | [测试](../tests/sect-contest.test.ts) |
| F57 | P1 | 只有自动测试 | 兼容女修选择另一种协作方案，中途保存，完成后检查传承和永久回访 | [测试](../tests/companionship.test.ts) |
| F59 | P1 | 只有自动测试 | 霜角鹿未败时主动撤回，再入核保留旧门结局 | [测试](../tests/remaining-setback-checkpoints.test.ts) |
| F64 | P1 | 只有自动测试 | 筑基试剑榜培养选丹药或物资，实查容量不足后再领 | [测试](../tests/foundation-growth-mainline.test.ts) |
| F65 | P1 | 只有自动测试 | 凝丹主药交工坊委托成丹，核工费、工期与数量 | [测试](../tests/golden-core.test.ts) |
| F66 | P1 | 只有自动测试 | 内比三胜选择灵地，首次兑现不再收租室费 | [测试](../tests/golden-core.test.ts) |
| F67 | P1 | 只有自动测试 | 内比三胜改选一次护持，突破后不能重领 | [测试](../tests/golden-core.test.ts) |
| F68 | P1 | 只有自动测试 | 内比入场月寿尽，不能结算入场费和比赛结果 | [测试](../tests/sect-contest.test.ts) |
| F69 | P1 | 只有自动测试 | 照玄主动夺简且获胜，确认法门归属、毁约关系及后续追索 | [测试](../tests/secret-pact.test.ts) |
| F70 | P1 | 只有自动测试 | 高阶任用按匹配的通达主修完成差事，核与备药路线不同的净收益 | [测试](../tests/recognition.test.ts) |
| F74 | P1 | 还没走 | 古道修支点后外缘失手，再进核免补给；以开单向裂隙失手对照该笔费用 | [入口／边界](../src/foundation-journey/growth.ts) |
| F75 | P1 | 还没走 | 雪线抢风口后比对绕缓坡的用月和受击，取材后重载核所选路线 | [入口／边界](../src/foundation-journey/growth.ts) |
| F76 | P1 | 还没走 | 以神识修复旧灵穴后实际凝丹，核花费、成功率说明与灵地状态 | [入口／边界](../src/golden-core/rules.ts) |
| F77 | P1 | 只有自动测试 | 从古道取得的归元阵髓作为第一份主材凝练，后续再取同类主材不重复提上限 | [测试](../tests/foundation-growth-mainline.test.ts) |
| F78 | P1 | 只有自动测试 | 婉拒照玄之约后再赴约，核月数及主线资格 | [测试](../tests/secret-pact.test.ts) |
| F81 | P1 | 只有自动测试 | 找到郁晚舟、取得同意，公开证据时隐去病人身份 | [测试](../tests/foundation-late.test.ts) |
| G06 | P1 | 只有自动测试 | 自留拓本用于药理问法，核对省月、两步亲习与合作状态 | [测试](../tests/golden-narrative-review.test.ts) |
| G07 | P1 | 只有自动测试 | 赠澄渊拓本后核灵地问法免复核月 | [测试](../tests/golden-story.test.ts) |
| G08 | P1 | 只有自动测试 | 赠衡璇拓本后核神识问法免复核月 | [测试](../tests/golden-story.test.ts) |
| G09 | P1 | 只有自动测试 | 赠照霜拓本后核功法问法免复核月 | [测试](../tests/golden-story.test.ts) |
| G50 | P1 | 只有自动测试 | 古渡侧堤改以稳流分工，用镇潮印或澄息法完成实测，读档核实际省时 | [测试](../tests/golden-reunion.test.ts) |
| G53 | P1 | 只有自动测试 | 外海主航道改走私人勘路，外府首胜核额外灵石 | [测试](../tests/outer-sea.test.ts) |
| G54 | P1 | 只有自动测试 | 满库存作侧堤分配，腾出容量后再选，确认批注与酬谢只落一次 | [测试](../tests/golden-reunion.test.ts) |
| G55 | P1 | 还没走 | 同一人物已完成一席问法，换另一席复查同题的耗时与已学状态 | [入口／边界](../src/golden-story/rules.ts) |
| G57 | P1 | 只有自动测试 | 问法跨月被会期来信中断，读信再学，不提前计作一项 | [测试](../tests/golden-story.test.ts) |
| N06 | P1 | 只有自动测试 | 镇潮印续炼心力归零，重办材料再开阵 | [测试](../tests/artifact-rites.test.ts) |
| N07 | P1 | 只有自动测试 | 定神珠续炼主动撤出，确认旧宝与已付成本 | [测试](../tests/artifact-rites.test.ts) |
| N32 | P1 | 只有自动测试 | 用委托炉炼化婴丹，核主辅药、费用、工期与成品 | [测试](../tests/nascent-soul.test.ts) |
| N33 | P1 | 只有自动测试 | 选轮用灵地后进凝婴三段，核维护费、耗月与稳定变化 | [测试](../tests/nascent-review-fixes.test.ts) |
| N34 | P1 | 只有自动测试 | 请合作道友轮值，核准备费用和实际开劫气势加成 | [测试](../tests/nascent-soul.test.ts) |
| I06 | P1 | 只有自动测试 | 未取戒时扩容普通袋，分趟运材，满载不丢第二块 | [测试](../tests/item-growth.test.ts) |
| I07 | P1 | 只有自动测试 | 修戒或重铸工期被事件打断，返场核原器与扣材 | [测试](../tests/item-growth.test.ts) |
| I25 | P1 | 只有自动测试 | 地图预测赶不上本届，仍走陆路，核到达月份与报名阻止 | [测试](../tests/auction-map.test.ts) |
| I31 | P1 | 还没走 | 正常人物从无戒取戒，连续带到金丹再修戒开养神丹，核跨境界库存和实际折料 | [入口／边界](ring-spirit-pill-review/README.md) |
| I33 | P1 | 只有自动测试 | 拍卖旧目录跨届，回复或重新进场不复活上届成交机会 | [测试](../tests/correspondence.test.ts) |
| S14 | P1 | 只有自动测试 | 主动写信给已失联者，等驿使投递，确认不冒写对方亲笔或发奖励 | [测试](../tests/correspondence-personal.test.ts) |
| S16 | P1 | 只有自动测试 | 公开潮图后在古渡实际买草，账目体现旧约折扣 | [测试](../tests/world-revisits.test.ts) |
| S17 | P1 | 只有自动测试 | 私图后在古渡买成丹，核另一种折扣 | [测试](../tests/world-revisits.test.ts) |
| S20 | P1 | 只有自动测试 | 独占后交札止争，额外加成撤回 | [测试](../tests/qi-narrative.test.ts) |
| S21 | P1 | 只有自动测试 | 独占后迎战，擒下对手 | [测试](../tests/qi-narrative.test.ts) |
| S22 | P1 | 只有自动测试 | 独占后迎战，放行对手 | [测试](../tests/qi-narrative.test.ts) |
| S23 | P1 | 只有自动测试 | 神识试阵改走用草路线，核报价、消耗与完成 | [测试](../tests/spirit-practice.test.ts) |
| S24 | P1 | 只有自动测试 | 定神珠续炼心力为零，与成功分界，扣料后重试 | [测试](../tests/artifact-rites.test.ts) |
| S25 | P1 | 只有自动测试 | 镇潮印续炼中途主动撤出，回港核原宝 | [测试](../tests/artifact-rites.test.ts) |
| S26 | P1 | 只有自动测试 | 药圃独行再入胜利，首通额外灵石和清心丹只发一次 | [测试](../tests/golden-core.test.ts) |
| S29 | P1 | 只有自动测试 | 外府首次分宝先取法门，内府再取余宝，防漏领与重复领取 | [测试](../tests/outer-sea.test.ts) |
| S30 | P1 | 只有自动测试 | 走散修勘路，以神识辨阵或付费受伤强破，完成后核永久伤害与灵石 | [测试](../tests/qi-preparation.test.ts) |
| S31 | P1 | 只有自动测试 | 检查已发生的大会和秘境消息，读信后用真实地点与既有事实核后续去向 | [测试](../tests/world-events.test.ts) |
| S32 | P1 | 只有自动测试 | 选择破线离渡，核出口放行与原簿损失 | [测试](../tests/foundation-late.test.ts) |
| F35 | P2 | 已确认待修 | 无名渡沉井旧刻，核对说明有面向作者的措辞 | [当前选项](../src/secret-pact/view.ts) |
| F82 | P2 | 只有自动测试 | 归山选择托药队寄家书，再访归山现场，核寄出与亲人下落分开表达 | [测试](../tests/foundation-narrative-revision.test.ts) |
| F85 | P2 | 只有自动测试 | 程砚接应时与陶泊同场，选择陶泊问货损，核人物入口与发言归属 | [测试](../tests/foundation-local-story-ui.test.ts) |
| O01 | — | 已实玩通过 | 渡口接寻人委托，山门药庐备药，雾林循绳，山祠逐合救人并交草 | [实玩记录](normal-play-20261116/ledger.md) |
| O02 | — | 已实玩通过 | 丹堂入门，长春诀装配前后试招和持草回气 | [实玩记录](opening-admission-20261119/README.md) |
| O03 | — | 已实玩通过 | 研修辨草录，确认同一人物采药增量 | [实玩记录](opening-admission-20261119/README.md) |
| O04 | — | 已实玩通过 | 剑院入门，守夜交差，佩剑后药坪复试 | [实玩记录](sword-school-review-20261119/README.md) |
| O05 | — | 已实玩通过 | 散修领取行装，暂缓拜师 | [实玩记录](independent-opening-20261119/README.md) |
| O06 | — | 已实玩通过 | 回药坪重议师承，已领行装不重发 | [实玩记录](independent-opening-20261119/README.md) |
| O07 | — | 已实玩通过 | 校单筹钱造剑 | [实玩记录](market-motivation-20261119/README.md) |
| O08 | — | 已实玩通过 | 药材分拣后交药 | [实玩记录](market-motivation-20261119/README.md) |
| O09 | — | 已实玩通过 | 跳过坊市短差，走首胜领剑 | [实玩记录](market-motivation-20261119/README.md) |
| O10 | — | 已实玩通过 | 护车失手，返场再接并交差 | [实玩记录](feedback-commission-review-20261118/FAILURE-REVIEW.md) |
| O11 | — | 已实玩通过 | 撤销未完短差，再接并完成 | [实玩记录](feedback-commission-review-20261118/FAILURE-REVIEW.md) |
| O12 | — | 已实玩通过 | 药单失手后重新交差 | [实玩记录](feedback-commission-review-20261118/FAILURE-REVIEW.md) |
| O13 | — | 已实玩通过 | 接护车差事，凭刻痕过避风路，旅亭记路 | [实玩记录](escort-wind-play-review/README.md) |
| O14 | — | 已实玩通过 | 青嶂补齐路簿，返坊重读 | [实玩记录](feedback-exploration-review-20261118/README.md) |
| O15 | — | 已实玩通过 | 雾岭营地、药圃／废驿至回声阵门，读信，旧祠归灯（收尾段） | [实玩记录](feedback-exploration-review-20261118/README.md) |
| O16 | — | 已实玩通过 | 回春谷先救采药人，领辨草录 | [实玩记录](feedback-exploration-review-20261118/README.md) |
| O17 | — | 已实玩通过 | 雾岭航图背记，领照夜篇 | [实玩记录](feedback-exploration-review-20261118/README.md) |
| O18 | — | 已实玩通过 | 雾海孤灯交家书，核对灵石 | [实玩记录](feedback-exploration-review-20261118/README.md) |
| O20 | — | 已实玩通过 | 凝神研读后直接辨药，不接护车仍可过关 | [实玩记录](short-loop-review/README.md) |
| O21 | — | 已实玩通过 | 医道救活镇风草，留下药站 | [实玩记录 · 第264行](implementation.md) |
| O22 | — | 已实玩通过 | 剑道劈关，商队架桥 | [实玩记录 · 第264行](implementation.md) |
| O23 | — | 已实玩通过 | 识阵修关，按时通行并在废驿读阵 | [实玩记录 · 第264行](implementation.md) |
| O24 | — | 已实玩通过 | 赴旧约后自留孤丹、自己筑基 | [实玩记录 · 第264行](implementation.md) |
| O25 | — | 已实玩通过 | 青嶂守阵委托，与筑基傀儡逐合交锋 | [实玩记录 · 第599行](agent-log.md) |
| O26 | — | 已实玩通过 | 独行取丹，补给恢复至筑基 | [实玩记录](wayfaring-review/new-game-playtest/foundation-continuation/README.md) |
| O27 | — | 已实玩通过 | 渡口失约的兼容旧档，选择继续独行时读陆迟后续 | [实玩记录](tide-interruption-review/README.md) |
| Q01 | — | 已实玩通过 | 洞府劳作、采药、吐纳及研读，核账与待处理事件 | [实玩记录](normal-play-20261116/ledger.md) |
| Q02 | — | 已实玩通过 | 小周天越过首个炼气瓶颈 | [实玩记录](normal-play-20261116/ledger.md) |
| Q03 | — | 已实玩通过 | 淬脉泉两战之间服药，再取凝露草、蟒蜕 | [实玩记录](normal-play-20261116/ledger.md) |
| Q04 | — | 已实玩通过 | 遗府巡廊与守台连续交锋，取得阵枢 | [实玩记录](normal-play-20261116/ledger.md) |
| Q05 | — | 已实玩通过 | 再入药谷，耗草引蟒取草 | [实玩记录](agency-review-20261118/README.md) |
| Q06 | — | 已实玩通过 | 辨泉后用守势稳水脉取草 | [实玩记录](agency-review-20261118/README.md) |
| Q07 | — | 已实玩通过 | 蟒蜕换钱 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q08 | — | 已实玩通过 | 蟒蜕换药 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q09 | — | 已实玩通过 | 阵枢换钱 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q10 | — | 已实玩通过 | 阵枢亲习并装配护身诀 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q11 | — | 已实玩通过 | 识兽亲习后对岩獾、青蟒实战 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q12 | — | 已实玩通过 | 辨枢亲习后对巡廊、守台实战 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q13 | — | 已实玩通过 | 补给不足败退，备药再战 | [实玩记录](feedback-qi-review-20261118/README.md) |
| Q14 | — | 已实玩通过 | 宗门护送考校首胜、领牌带药护队 | [实玩记录](escort-extra-review/README.md) |
| Q15 | — | 已实玩通过 | 熟路交接，辞任再受任，确认收益与履历 | [实玩记录](escort-extra-review/README.md) |
| Q16 | — | 已实玩通过 | 神识不足，凭炼气后期修为免药交差 | [实玩记录](noherb-review/README.md) |
| Q17 | — | 已实玩通过 | 熟路护送凭识阵免药，核一月与8石报酬 | [实玩记录](normal-play-20261116/ledger.md) |
| Q18 | — | 已实玩通过 | 办宗门差事，退回后再入考校 | [实玩记录](feedback-commission-review-20261118/README.md) |
| Q19 | — | 已实玩通过 | 两月差事从接领到结算，读档查看履历 | [实玩记录](feedback-commission-review-20261118/README.md) |
| Q20 | — | 已实玩通过 | 试剑台罗砺首胜，核对基础剑与重铸剑回合数 | [实玩记录](reforged-sword-play-20261119/README.md) |
| Q21 | — | 已实玩通过 | 试剑榜巩砚，用术法、灵瓶回流及无草基础招式核对实际伤害 | [实玩记录 · 第1313行](agent-log.md) |
| Q22 | — | 已实玩通过 | 炼气圆满、行功服丹，筑基后继续同一人物 | [实玩记录](normal-play-20261116/ledger.md) |
| Q23 | — | 已实玩通过 | 筑基三段强推后主动收势，核对一月与丹药、历练保留 | [实玩记录](p0-foundation-review/README.md) |
| Q24 | — | 已实玩通过 | 石涧药窟辨阵后实际处理药性，用药液调息 | [实玩记录](narrative-implementation/qi/README.md) |
| Q27 | — | 已实玩通过 | 药谷二程直接击退青蟒取草 | [实玩记录](field-props-review-20261119/README.md) |
| Q28 | — | 已实玩通过 | 炼气行功缺草，换神识、根基和功法三法，服丹后升境 | [实玩记录](agency-review-20261118/README.md) |
| Q29 | — | 已实玩通过 | 炼气首次护药队，接受领队后备药，核草、灵石、贡献 | [实玩记录](normal-play-20261116/ledger.md) |
| Q32 | — | 已实玩通过 | 筑基最后服丹遇寿尽，从终章重载核无筑基、无重复扣丹 | [实玩记录](p0-foundation-review/README.md) |
| Q33 | — | 已实玩通过 | 筑基最终服丹失败，按原角色补丹再过关，核伤势、丹方与岁月 | [实玩记录](p0-foundation-review/README.md) |
| Q34 | — | 已实玩通过 | 减少动态效果下，药谷战中刷新续取，检查可达性 | [实玩记录 · 第1301行](agent-log.md) |
| Q35 | — | 已实玩通过 | 药谷修行经水路获胜，核永久气势与首份收益 | [实玩记录](normal-play-20261116/ledger.md) |
| Q36 | — | 已实玩通过 | 师门修行过考校，使用已修灵剑和剑经杀招 | [实玩记录](escort-extra-review/README.md) |
| Q37 | — | 已实玩通过 | 首次以清心丹提升神识，再用装配反馈核御器空间 | [实玩记录](normal-play-20261116/ledger.md) |
| Q38 | — | 已实玩通过 | 回领未领的药队谢礼，灵瓶到账但未自动装备 | [实玩记录](normal-play-20261116/ledger.md) |
| F01 | — | 已实玩通过 | 青嶂勘路后到无名渡，沉井胜石偶、领传承、修分念诀 | [实玩记录](normal-play-20261116/ledger.md) |
| F02 | — | 已实玩通过 | 筑基中期药泽取材、自行加工后返庄 | [实玩记录](normal-play-20261116/ledger.md) |
| F03 | — | 已实玩通过 | 剑主修、长春传承，仍用旧主修通过试法 | [实玩记录](agency-review-20261118/README.md) |
| F04 | — | 已实玩通过 | 跳过边关救援，长风归流到600并开启取药 | [实玩记录](agency-review-20261118/README.md) |
| F05 | — | 已实玩通过 | 长春主修、归元传承，用原主修试法至解锁上限 | [实玩记录](p0-foundation-review/README.md) |
| F06 | — | 已实玩通过 | 归元主修、剑传承，用原主修试法至解锁上限 | [实玩记录](p0-foundation-review/README.md) |
| F07 | — | 已实玩通过 | 药庄首次主材走查渠、药泽、凝练、接照玄约 | [实玩记录](estate-first-refinement-review/README.md) |
| F08 | — | 已实玩通过 | 取成熟药心走减产单，请岑霁加工，交付核钱 | [实玩记录](estate-order-review-20261119/README.md) |
| F09 | — | 已实玩通过 | 记名弟子借炉交8贡献 | [实玩记录](sect-pharmacy-review/README.md) |
| F10 | — | 已实玩通过 | 内门借炉交6贡献 | [实玩记录](sect-pharmacy-review/README.md) |
| F11 | — | 已实玩通过 | 贡献不足时核对禁用及补足途径 | [实玩记录](sect-pharmacy-review/README.md) |
| F12 | — | 已实玩通过 | 药庄分圃，回访试种 | [实玩记录](task-completion-review-20261118/README.md) |
| F13 | — | 已实玩通过 | 押产还欠，回访验药 | [实玩记录](task-completion-review-20261118/README.md) |
| F14 | — | 已实玩通过 | 拆分药圃与药库，回访送箱 | [实玩记录](task-completion-review-20261118/README.md) |
| F15 | — | 已实玩通过 | 雪线公开经过，辨痕在采髓和接应生效 | [实玩记录](task-completion-review-20261118/README.md) |
| F16 | — | 已实玩通过 | 保护证人，备用引绳兑现减伤 | [实玩记录](task-completion-review-20261118/README.md) |
| F17 | — | 已实玩通过 | 修补留引，两地实战触发借力 | [实玩记录](task-completion-review-20261118/README.md) |
| F18 | — | 已实玩通过 | 旅亭补檐后指路 | [实玩记录](task-completion-review-20261118/README.md) |
| F19 | — | 已实玩通过 | 旅亭留灯挂标后回访 | [实玩记录](task-completion-review-20261118/README.md) |
| F20 | — | 已实玩通过 | 霜角鹿零草战败，离返整备重试 | [实玩记录](remaining-setback-review-20261118/README.md) |
| F21 | — | 已实玩通过 | 古道内层战败，恢复并取胜 | [实玩记录](remaining-setback-review-20261118/README.md) |
| F22 | — | 已实玩通过 | 雪线旧门缺盘缠败退后筹资再战 | [实玩记录](feedback-setback-review-20261118/README.md) |
| F23 | — | 已实玩通过 | 古道内层主动撤退后再救 | [实玩记录](feedback-setback-review-20261118/README.md) |
| F24 | — | 已实玩通过 | 边关外缘探路及接应现场 | [实玩记录](frontier-review-20261119/README.md) |
| F25 | — | 已实玩通过 | 独行稳脉继续修行 | [实玩记录](frontier-review-20261119/README.md) |
| F26 | — | 已实玩通过 | 兼容女修救尹照川，回营读档 | [实玩记录](legacy-rescue-play-review/README.md) |
| F27 | — | 已实玩通过 | 兼容女修救闻岑一队，回营读档 | [实玩记录](legacy-rescue-play-review/README.md) |
| F28 | — | 已实玩通过 | 苏婉宁联络、重逢与外出接应 | [实玩记录](normal-play-20261116/ledger.md) |
| F29 | — | 已实玩通过 | 修满筑基、归山、进入凝丹准备 | [实玩记录](normal-play-20261116/ledger.md) |
| F30 | — | 已实玩通过 | 药庄核货单，返读海产与货损 | [实玩记录](foreign-ledger-play-review/README.md) |
| F31 | — | 已实玩通过 | 古道核药签，返读护路与校图 | [实玩记录](foreign-ledger-play-review/README.md) |
| F32 | — | 已实玩通过 | 雪线核修阵副簿，认出照霜旧标 | [实玩记录](narrative-implementation/foundation/README.md) |
| F33 | — | 已实玩通过 | 行前居师门交接 | [实玩记录](narrative-implementation/foundation/README.md) |
| F34 | — | 已实玩通过 | 归山选择收好旧信，复读收藏事实 | [实玩记录](narrative-implementation/foundation/README.md) |
| F36 | — | 已实玩通过 | 照玄让宝、离府，主线与后续接应可继续 | [实玩记录](pact-continuation-20261113/README.md) |
| F37 | — | 已实玩通过 | 照玄失手退回、备药重战贺崇、拿护脉法并实战 | [实玩记录](normal-play-20261116/ledger.md) |
| F38 | — | 已实玩通过 | 断碑驿较量，撤回备药再签止争约 | [实玩记录](stele-courtyard-review/README.md) |
| F39 | — | 已实玩通过 | 玩家先动手，付赔偿见证止争 | [实玩记录](stele-courtyard-review/README.md) |
| F40 | — | 已实玩通过 | 对方先毁约，免费见证止争并保留法门 | [实玩记录](stele-courtyard-review/README.md) |
| F42 | — | 已实玩通过 | 松间石台首胜后交还余场赛签领取补给 | [实玩记录](foundation-scene-review-20261119/README.md) |
| F43 | — | 已实玩通过 | 内比两胜后交第三场赛签，领取回春散、主药与护脉丹 | [实玩记录](contest-two-wins-review/README.md) |
| F44 | — | 已实玩通过 | 内比三胜、领草并结算名次 | [实玩记录](normal-play-20261116/ledger.md) |
| F45 | — | 已实玩通过 | 内比交锋主动认输，核对已胜场次和重载 | [实玩记录 · 第789行](agent-log.md) |
| F48 | — | 已实玩通过 | 凝露药圃独行胜石偶取主药 | [实玩记录](normal-play-20261116/ledger.md) |
| F49 | — | 已实玩通过 | 凝丹备护持，首次收势留丹，再行功成功穿境 | [实玩记录](normal-play-20261116/ledger.md) |
| F50 | — | 已实玩通过 | 药圃失败后返回整备重试 | [实玩记录](garden-setback-20261118/README.md) |
| F51 | — | 已实玩通过 | 凝丹只剩六个月寿元，行前拒绝叩关，核境界和资源不变 | [实玩记录](p0-goldencore-review/README.md) |
| F52 | — | 已实玩通过 | 药庄缓烘散热制药领草，凭记录求教 | [实玩记录](estate-life-review/README.md) |
| F53 | — | 已实玩通过 | 护运三批领工钱 | [实玩记录](estate-life-review/README.md) |
| F54 | — | 已实玩通过 | 混走短坡水渠，改领草后学分层封药 | [实玩记录](estate-life-review/README.md) |
| F55 | — | 已实玩通过 | 兼容伙伴正式组件，识阵走公共干道失败后改装重试 | [实玩记录](companionship-review/README.md) |
| F56 | — | 已实玩通过 | 兼容尹照川备草走备用线路 | [实玩记录](companionship-review/README.md) |
| F58 | — | 已实玩通过 | 筑基试剑榜争魁，从前四场已胜的档打决赛并领奖 | [实玩记录](foundation-late-review/README.md) |
| F60 | — | 已实玩通过 | 凝露药圃合作取药，回春散与主药到账 | [实玩记录](normal-play-20261116/ledger.md) |
| F61 | — | 已实玩通过 | 自行合凝丹、租静室并备护持 | [实玩记录](normal-play-20261116/ledger.md) |
| F62 | — | 已实玩通过 | 保全根床后击退玄鳞螈，加工交正常药单 | [实玩记录](estate-marsh-review-20261119/README.md) |
| F63 | — | 已实玩通过 | 沉井回声护神，战中续读，得残篇后研修分念诀 | [实玩记录](spirit-growth-review/README.md) |
| F71 | — | 已实玩通过 | 雪线以行功护寒走缓坡，实战取材 | [实玩记录](foundation-route-review-20261113/README.md) |
| F72 | — | 已实玩通过 | 归山窗边与苏婉宁歇脚，离席回到原地点 | [实玩记录](foundation-route-review-20261113/README.md) |
| F73 | — | 已实玩通过 | 凝丹最终有失败风险的正常行功，实际失败后补取主药、重炼、再成丹，核已花材料与灵地保留 | [实玩记录](p0-goldencore-review/README.md) |
| F79 | — | 已实玩通过 | 内比入场第一合后刷新，读回同一场次和剩余气势 | [实玩记录](golden-core-review/README.md) |
| F80 | — | 已实玩通过 | 离渡执卫后选护送渡客，未公开名册 | [实玩记录](normal-play-20261116/ledger.md) |
| F83 | — | 已实玩通过 | 药庄先核货单，再去古道对船号、问陶泊，到雪线重载复读 | [实玩记录](foreign-ledger-play-review/README.md) |
| F84 | — | 已实玩通过 | 古道先核药签，药庄配单后返古道问陶泊，再去雪线重载复读 | [实玩记录](foreign-ledger-play-review/README.md) |
| G01 | — | 已实玩通过 | 穿云壁抵古渡、潮尺测读并复测 | [实玩记录](golden-play-20261116/README.md) |
| G02 | — | 已实玩通过 | 外府胜取镇潮印、认主，容量不足换装 | [实玩记录](golden-play-20261116/README.md) |
| G03 | — | 已实玩通过 | 内府胜利后续修原法、交潮图 | [实玩记录](golden-play-20261116/README.md) |
| G04 | — | 已实玩通过 | 凝炼丹元进入金丹中期 | [实玩记录](golden-play-20261116/README.md) |
| G05 | — | 已实玩通过 | 公开论法处请教灵地与护持，完成现场操作 | [实玩记录](golden-completion/story/README.md) |
| G10 | — | 已实玩通过 | 外海内府气势耗尽，进入终章后读档，核第二件宝物未发 | [实玩记录](p0-goldencore-review/README.md) |
| G11 | — | 已实玩通过 | 诸宗会顾沧遥、纪闻霜两胜得入境资格 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G12 | — | 已实玩通过 | 归潮外殿取得定神珠 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G13 | — | 已实玩通过 | 归潮内层取得抱元录和灵髓 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G14 | — | 已实玩通过 | 融汇丹元进金丹后期 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G15 | — | 已实玩通过 | 常设考核实际败退养伤再胜 | [实玩记录](conclave-failure-feedback-20261118/README.md) |
| G16 | — | 已实玩通过 | 正式大比第二轮败退及本届报名锁定 | [实玩记录](conclave-failure-feedback-20261118/README.md) |
| G17 | — | 已实玩通过 | 大比轮间退赛与战中撤回 | [实玩记录](conclave-failure-feedback-20261118/README.md) |
| G18 | — | 已实玩通过 | 归潮外殿败退后再入取珠 | [实玩记录](conclave-failure-feedback-20261118/README.md) |
| G19 | — | 已实玩通过 | 归潮深殿败退后直返阵枢再胜 | [实玩记录](conclave-failure-feedback-20261118/README.md) |
| G20 | — | 已实玩通过 | 跨届候会再报名、三轮夺魁，核奖与后续资格 | [实玩记录](occasion-integration-20261116/README.md) |
| G21 | — | 已实玩通过 | 归潮自行护神取髓后炼化 | [实玩记录](marrow-play-review/README.md) |
| G22 | — | 已实玩通过 | 药护失手后调养重试并炼化 | [实玩记录](marrow-play-review/README.md) |
| G23 | — | 已实玩通过 | 潮隙浅探返回 | [实玩记录](outer-tide-review-20261119/README.md) |
| G24 | — | 已实玩通过 | 神识较低深探撤回 | [实玩记录](outer-tide-review-20261119/README.md) |
| G25 | — | 已实玩通过 | 高神识深探收材，跨期再探 | [实玩记录](tide-extra-review/README.md) |
| G26 | — | 已实玩通过 | 深探路上月结旧约中断，读档不补发 | [实玩记录](tide-interruption-review/README.md) |
| G27 | — | 已实玩通过 | 苏婉宁侧堤重逢，用珠辨影并公开药路 | [实玩记录](travel-reunion-20261119/README.md) |
| G28 | — | 已实玩通过 | 御潮纹剑破桩，私留底图后回访，运法用共同批注 | [实玩记录](private-chart-play-review/README.md) |
| G29 | — | 已实玩通过 | 勘潮收信寄药、抵古渡探望与后续来信 | [实玩记录](friend-journey-review/playthrough-20261105.md) |
| G30 | — | 已实玩通过 | 离照合作探路，用护潮符过外层 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G31 | — | 已实玩通过 | 离照内层取辅药、分念试炉、公开排潮记录 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G32 | — | 已实玩通过 | 离照外层积毒失手，返港复养再战 | [实玩记录](remaining-task-failures-20261118/README.md) |
| G33 | — | 已实玩通过 | 内层主动撤离，往返重新取药 | [实玩记录](late-inner-feedback-20261118/README.md) |
| G34 | — | 已实玩通过 | 内层十八合超时，复养后重试 | [实玩记录](late-inner-feedback-20261118/README.md) |
| G35 | — | 已实玩通过 | 积毒致死并重载终章 | [实玩记录](late-inner-feedback-20261118/README.md) |
| G36 | — | 已实玩通过 | 试炉失稳留炉，返港再来，弃液重备验方 | [实玩记录](late-inner-feedback-20261118/README.md) |
| G37 | — | 已实玩通过 | 内层毒未满但气势耗尽，重载核死因 | [实玩记录](lizhao-final-exchange-20261119/README.md) |
| G38 | — | 已实玩通过 | 伏潮湾绕行避争 | [实玩记录](han-pursuit-feedback-20261118/peaceful-routes.md) |
| G39 | — | 已实玩通过 | 战前撤回后重新应对 | [实玩记录](han-pursuit-feedback-20261118/peaceful-routes.md) |
| G40 | — | 已实玩通过 | 战前付赔偿并核公共轮药价 | [实玩记录](han-pursuit-feedback-20261118/peaceful-routes.md) |
| G41 | — | 已实玩通过 | 结伴及设伏进入交锋，撤回再挑战 | [实玩记录](han-pursuit-feedback-20261118/battle.md) |
| G42 | — | 已实玩通过 | 交锋气势尽而陨落 | [实玩记录](han-pursuit-feedback-20261118/battle.md) |
| G43 | — | 已实玩通过 | 胜后付赔偿 | [实玩记录](han-pursuit-feedback-20261118/post-victory.md) |
| G44 | — | 已实玩通过 | 公开雇契 | [实玩记录](han-pursuit-feedback-20261118/post-victory.md) |
| G45 | — | 已实玩通过 | 宽放韩砺舟 | [实玩记录](han-pursuit-feedback-20261118/post-victory.md) |
| G46 | — | 已实玩通过 | 杀韩砺舟 | [实玩记录](han-pursuit-feedback-20261118/post-victory.md) |
| G47 | — | 已实玩通过 | 实际接流、合流与检验，问法已学再读档 | [实玩记录](world-depth-review/material-practice/README.md) |
| G48 | — | 已实玩通过 | 神识试阵走混合方法，失手后恢复并完成 | [实玩记录](world-depth-review/spirit-practice/README.md) |
| G49 | — | 已实玩通过 | 运法续试先新流后旧流，回涌后刷新，排流、重新接流完成 | [实玩记录](world-depth-review/practice-agency/README.md) |
| G51 | — | 已实玩通过 | 旧版离照败退档读回正确疗程，再入场刷新续战 | [实玩记录 · 第1332行](agent-log.md) |
| G52 | — | 已实玩通过 | 侧堤用普通布锚后实测、选私留、收到分别短笺 | [实玩记录](world-depth-review/reunion.md) |
| G56 | — | 已实玩通过 | 结丹后以散修引荐穿云壁，核首次奖励 | [实玩记录](golden-continuation-20261113/README.md) |
| G58 | — | 已实玩通过 | 温养定神珠后实际换装，带入下一层归潮实战 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| G59 | — | 已实玩通过 | 金丹中期突破前存手动槽，再读取同一槽复验 | [实玩记录 · 第639行](agent-log.md) |
| G60 | — | 已实玩通过 | 胜后先回港，再赴伏潮湾击败对手取契 | [实玩记录](han-pursuit-feedback-20261118/README.md) |
| G61 | — | 已实玩通过 | 续试分药开侧孔造成混流，合盏恢复，收取后查库存 | [实玩记录](world-depth-review/practice-agency/README.md) |
| G62 | — | 已实玩通过 | 护阵验潮受湿，晾干再护药架，转移高台后重载 | [实玩记录](world-depth-review/practice-agency/README.md) |
| N01 | — | 已实玩通过 | 金丹圆满、临行交代、筹化婴丹、三段行功 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| N02 | — | 已实玩通过 | 正式三重雷劫存活，完成凝婴 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| N03 | — | 已实玩通过 | 凝婴行功失稳，养伤和补药后重试 | [实玩记录](remaining-task-failures-20261118/README.md) |
| N04 | — | 已实玩通过 | 镇潮印续炼三关，战中重载保心力 | [实玩记录](nascent-rites-20261113/README.md) |
| N05 | — | 已实玩通过 | 定神珠续炼三关，终点保留御器 | [实玩记录](nascent-rites-20261113/README.md) |
| N08 | — | 已实玩通过 | 末重十二合雷势未清而退关，查丹药与伤势 | [实玩记录](thunder-timeout-review/README.md) |
| N09 | — | 已实玩通过 | 正式雷劫主动出招陨落，进死亡结局 | [实玩记录](mortality-review/README.md) |
| N10 | — | 已实玩通过 | 洞府自然寿尽，冻结人生并核终章 | [实玩记录](mortality-review/README.md) |
| N11 | — | 已实玩通过 | 正式雷劫同一击双方归零，终章优先，不能晋升 | [实玩记录](p0-goldencore-review/README.md) |
| N12 | — | 已实玩通过 | 稳固半年出关、立下护渡职责、完成首次元婴护渡 | [实玩记录](nascent-after-20261116/README.md) |
| N13 | — | 已实玩通过 | 旧友简礼谢职，回礼和账目留存 | [实玩记录](nascent-court-guests-review/README.md) |
| N14 | — | 已实玩通过 | 丹堂正式礼受职，逐位交谈、核礼资 | [实玩记录](nascent-court-guests-review/README.md) |
| N15 | — | 已实玩通过 | 剑院正式礼受职，托执事回礼 | [实玩记录](sword-court-reply-review/README.md) |
| N16 | — | 已实玩通过 | 剑院简礼谢职，重载再回礼 | [实玩记录](sword-court-reply-review/README.md) |
| N17 | — | 已实玩通过 | 结契、礼庭与出关前后人物回应，核名单 | [实玩记录](occasion-integration-20261116/README.md) |
| N18 | — | 已实玩通过 | 此岸收势后铺开慢渡 | [实玩记录](nascent-escort-feedback-20261118/README.md) |
| N19 | — | 已实玩通过 | 回水湾收势，重载转侧岸续渡 | [实玩记录](nascent-escort-feedback-20261118/README.md) |
| N20 | — | 已实玩通过 | 用镇潮印连续引航 | [实玩记录](nascent-escort-feedback-20261118/README.md) |
| N21 | — | 已实玩通过 | 镇流已失效，改自身护持到岸 | [实玩记录](nascent-escort-feedback-20261118/README.md) |
| N22 | — | 已实玩通过 | 连续引航需两月：余寿 1、2 月均拒绝，核舟位与年月不动；余寿 3 月实际登岸，剩 1 月 | [实玩记录](p0-crossing-review/README.md) |
| N23 | — | 已实玩通过 | 引航遇正式月结赴约，处理后重入护渡，核舟位、路标及重载（合成有效档）；正常档另验收势、读信、续渡 | [实玩记录](p0-crossing-review/README.md) |
| N24 | — | 已实玩通过 | 凝婴首重主动退劫再静养 | [实玩记录](nascent-stage-20261119/README.md) |
| N25 | — | 已实玩通过 | 暂缓礼仪出庭，再返回补礼并继续护渡 | [实玩记录](nascent-stage-20261119/README.md) |
| N26 | — | 已实玩通过 | 圆满考验、凝婴前安排家事与闭关，核离开/回到主线 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| N27 | — | 已实玩通过 | 成年双方有意后结契，跨境界核人物实际在场 | [实玩记录](occasion-integration-20261116/README.md) |
| N28 | — | 已实玩通过 | 出关后才核验苏婉宁消息，结契、共餐，过往礼宾不追补 | [实玩记录 · 第628行](agent-log.md) |
| N29 | — | 已实玩通过 | 复核药理后稳火自炼化婴丹，材料与丹数相符 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| N30 | — | 已实玩通过 | 修复静室、布外护阵，再入关核实际条件 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| N31 | — | 已实玩通过 | 正式开劫前试雷，核输赢不会冒充渡劫 | [实玩记录](golden-mid-to-nascent-20261116/README.md) |
| I01 | — | 已实玩通过 | 无名渡解禁取戒、带回器髓 | [实玩记录](item-growth-review/continuous-20261105/README.md) |
| I02 | — | 已实玩通过 | 修复内层后自炼回春散，核每炉省草 | [实玩记录](item-growth-review/continuous-20261105/README.md) |
| I03 | — | 已实玩通过 | 二阶归元灵瓶重铸，装配后试法阵兑现 | [实玩记录](item-growth-review/continuous-20261105/README.md) |
| I04 | — | 已实玩通过 | 渡工分匣封装，核实际扣费和余材 | [实玩记录](reforged-sword-play-20261119/README.md) |
| I05 | — | 已实玩通过 | 听松灵剑重铸，同档对罗砺验证反击和辨影 | [实玩记录](reforged-sword-play-20261119/README.md) |
| I08 | — | 已实玩通过 | 未修戒持五株被拒，修戒后自炼养神丹 | [实玩记录](ring-spirit-pill-review/README.md) |
| I09 | — | 已实玩通过 | 同起点改委托，核五株凝露灵草与不同工费 | [实玩记录](ring-spirit-pill-review/README.md) |
| I10 | — | 已实玩通过 | 照隙镜委托、容量不足换装、精炼后赴会实战 | [实玩记录](forge-extra-review/README.md) |
| I11 | — | 已实玩通过 | 镇岳钟委托精炼后对顾沧遥 | [实玩记录](forge-pair-review/README.md) |
| I12 | — | 已实玩通过 | 缚风索委托精炼后对顾沧遥 | [实玩记录](forge-pair-review/README.md) |
| I13 | — | 已实玩通过 | 争潮纹剑胚失败，养伤返港取得剑胚 | [实玩记录](artifact-failure-20261118/README.md) |
| I14 | — | 已实玩通过 | 温养潮纹剑，实战首次破罡 | [实玩记录](tideblade-continuation-20261113/README.md) |
| I15 | — | 已实玩通过 | 先守后出潮纹剑 | [实玩记录](tide-sword-duel-review/README.md) |
| I16 | — | 已实玩通过 | 先辨后出潮纹剑，重载核两种剑势 | [实玩记录](tide-sword-duel-review/README.md) |
| I17 | — | 已实玩通过 | 坊市小拍全让，未扣钱 | [实玩记录](auction-after-sale-20261119/README.md) |
| I18 | — | 已实玩通过 | 沧澜竞得材料，余拍放弃，返古渡实际开两炉 | [实玩记录](auction-after-sale-20261119/README.md) |
| I19 | — | 已实玩通过 | 拍研修札使心得0至2，解锁研修 | [实玩记录](auction-study-20261119/README.md) |
| I20 | — | 已实玩通过 | 已有2点拍札至4，研修已装配功法 | [实玩记录](auction-study-20261119/README.md) |
| I21 | — | 已实玩通过 | 拍得镇岳钟，退出余拍后装配（浏览器正式组件） | [实玩记录](treasures-review/README.md) |
| I22 | — | 已实玩通过 | 赴拍途中停舟读信，重载后续航 | [实玩记录](auction-passage-review/README.md) |
| I23 | — | 已实玩通过 | 中断后放弃航程 | [实玩记录](auction-passage-review/README.md) |
| I24 | — | 已实玩通过 | 已经到会场候会时寿尽，不能提前入场、成交或重抽 | [实玩记录](p0-crossing-review/README.md) |
| I26 | — | 已实玩通过 | 储物袋已持／图鉴切换，收回再出战定神珠 | [实玩记录](agency-review-20261118/README.md) |
| I27 | — | 已实玩通过 | 装备护身诀后研修，确认减伤 | [实玩记录](agency-review-20261118/README.md) |
| I28 | — | 已实玩通过 | 元婴回春散分炉，核库存增加 | [实玩记录](agency-review-20261118/README.md) |
| I29 | — | 已实玩通过 | 金丹采凝露灵草后无戒自炼养神丹，核实际材料 | [实玩记录 · 第136行](realm-number-scale-plan.md) |
| I30 | — | 已实玩通过 | 小境界提升后核成长面板与神识／御器变化 | [实玩记录](growth-normal-play-20261116/README.md) |
| I32 | — | 已实玩通过 | 坊市小拍竞得镇岳钟和归元息、放弃回春散；功法与实付重载保留 | [实玩记录 · 第1336行](agent-log.md) |
| S01 | — | 已实玩通过 | 筑基内陆旅行抵达、读档 | [实玩记录](normal-travel-review-20261116/README.md) |
| S02 | — | 已实玩通过 | 金丹跨海往返后核地点和行装 | [实玩记录](normal-travel-review-20261116/README.md) |
| S03 | — | 已实玩通过 | 元婴跨区抵达，重载保留 | [实玩记录](normal-travel-review-20261116/README.md) |
| S04 | — | 已实玩通过 | 金丹飞行到旅亭，可暂停继续、略过和重载 | [实玩记录](travel-reunion-20261119/README.md) |
| S05 | — | 已实玩通过 | 元婴返居后飞赴雪线 | [实玩记录](travel-reunion-20261119/README.md) |
| S06 | — | 已实玩通过 | 筑基从无名渡赴旧路会面，消耗草药照料伤者 | [实玩记录](travel-reunion-20261119/README.md) |
| S07 | — | 已实玩通过 | 排两月劳作核报酬 | [实玩记录](agency-review-20261118/README.md) |
| S08 | — | 已实玩通过 | 阅读传讯、关注会期并重载 | [实玩记录](agency-review-20261118/README.md) |
| S09 | — | 已实玩通过 | 取消行程回修行，核原地与时间 | [实玩记录](agency-review-20261118/README.md) |
| S10 | — | 已实玩通过 | 修行前预留赴拍路程，提前出关但不代报名 | [实玩记录](world-notifications-20261113/README.md) |
| S11 | — | 已实玩通过 | 死亡档重载，核终章、人物履历及后续操作锁定 | [实玩记录](mortality-review/README.md) |
| S12 | — | 已实玩通过 | 建立新人生后，从案头恢复上一人生的独立归档，自动档与手动档不串 | [实玩记录](p0-save-review/README.md) |
| S13 | — | 已实玩通过 | 遇未知手动槽版本，从正式界面拒绝覆盖后仍能读取原有好档 | [实玩记录](p0-save-review/README.md) |
| S15 | — | 已实玩通过 | 药庄旧工单购药，扣优惠价，离开重载 | [实玩记录](world-depth-review/revisits.md) |
| S18 | — | 已实玩通过 | 标题菜单、帮助、反馈复制及记录工具同意入口 | [实玩记录](steam-playtest-review/README.md) |
| S19 | — | 已实玩通过 | 赠丹后自行炼丹，主线仍可继续 | [实玩记录 · 第264行](implementation.md) |
| S27 | — | 已实玩通过 | 雾岭与雾海险地，失手后用陆迟援助、养伤提升把握，再通关 | [实玩记录 · 第194行](implementation.md) |
| S28 | — | 已实玩通过 | 父亲来信终章后主动封存，再继续同一人生 | [实玩记录 · 第194行](implementation.md) |
| S33 | — | 已实玩通过 | 旧档跨版本导入后，经正式入口完成筑基行功 | [实玩记录](agency-review-20261118/README.md) |
| S34 | — | 已实玩通过 | 药物静养安排在痊愈时停下，刷新核伤势和剩余资源 | [实玩记录 · 第194行](implementation.md) |
| S35 | — | 已实玩通过 | 渡口送信、赴约温养根基，按月核信任与资源 | [实玩记录](normal-play-20261116/ledger.md) |
| S36 | — | 已实玩通过 | 行功中写档失败，原阶段可读，恢复存储后重试，不重扣丹药 | [实玩记录](p0-save-review/README.md) |
| S37 | — | 已实玩通过 | 已有角色新建人生，归档写入失败时原角色仍能继续 | [实玩记录](p0-save-review/README.md) |
| S38 | — | 已实玩通过 | 同一长春诀按筑基、金丹与旧战斗单位出招，实扣草与恢复量吻合 | [实玩记录 · 第1283行](agent-log.md) |
| S39 | — | 已实玩通过 | 重复短修不阻塞再开关，遇会期或小境界则显示重要反馈 | [实玩记录 · 第1283行](agent-log.md) |
| S40 | — | 已实玩通过 | 高阶药材从空库存购入再耗尽，刷新后持有筛选正确 | [实玩记录 · 第1283行](agent-log.md) |
| S41 | — | 已实玩通过 | 人物关系内读身世，核月份与好感保持原值 | [实玩记录](agency-review-20261118/README.md) |
| S42 | — | 已实玩通过 | 标题导入仅在药庄核单的 v68 档，刷新仍只保留药庄见闻 | [实玩记录](foreign-ledger-play-review/README.md) |
| S43 | — | 已实玩通过 | 标题导入仅在古道核单的 v68 档，刷新仍只保留古道见闻 | [实玩记录](foreign-ledger-play-review/README.md) |

## 已确认问题和容易误算的边界

- **无名渡沉井旧刻**。本次在 1280×720 Chrome 打开仓库已有的现场检查点，点“沉井检查点”→“沉井旧刻”。“核对沉井旧刻度”按钮下实显“对照水位，留下有限观察，不断言全界秘密。”后半句是对叙事作者的要求。归入 P2；复验时应能看懂要比哪两处水位／旧刻。未观察到进度或数值损失。[复现入口](narrative-implementation/foundation/local-story-preview.html) · [按钮绑定](../src/foundation-journey/FoundationPanel.vue)
- 外宗货单三地首读、同一角色双向核单问陶泊，以及两份 v68 老档迁移分别有实玩证据。程砚与陶泊同场时选择说话人，目前只有组件覆盖。[双向核单和旧档](foreign-ledger-play-review/README.md)
- 归潮深殿已有后来重入、取髓与败退重试；金丹正式大比也已有跨届再战。归潮、内比、正式大比的奖励与会期分开计。韩砺舟十八合超时在现有规则下不可达，护渡没有敌方或战败结局，均不计待走。[归潮](conclave-failure-feedback-20261118/README.md) · [跨届](occasion-integration-20261116/README.md) · [韩砺舟](han-pursuit-feedback-20261118/README.md)
- 三路取材后的一组八种地方结局早期只实走三种，后有另外五种的逐项操作、回访和读档，均已计入。药谷二程引蟒、辨泉和击退也已三路走完。[八种地方结局](task-completion-review-20261118/README.md) · [药谷三解](field-props-review-20261119/README.md)

## 入口对照与范围

从 TypeScript 的 [Command 联合类型](../src/world.ts) 展开核对了全部 **67 个顶层命令名**。下表用于防漏入口。命令还包含受旧档限制、由系统调用或在多个地点共用的动作，不能直接当成 67 个场景。

| 入口族 | 命令名 | 对应清单 |
|---|---|---|
| 开局、旧约与地方探索 | `beginChapter`、`identity`、`adventure`、`road`、`mist`、`expedition`、`explore`、`aid`、`challenge`、`mentor`、`choose`、`revisitRelic`、`retire`、`continue`、`next` | O、Q、S；旧结语封存／继续与新人生分开，新人生不继承旧奖。 |
| 宗门、人物与擂台 | `join`、`duty`、`promote`、`recognition`、`visit`、`background`、`readOrigin`、`outing`、`confess`、`companionship`、`arenaScout`、`arenaStart`、`arenaTurn`、`arenaWithdraw` | O、Q、F、S；女修列兼容旧档，正式创建入口为男修。 |
| 修行、炉房与行装 | `advance`、`prepare`、`enqueue`、`clearQueue`、`queueTick`、`learning`、`learn`、`equip`、`trainTechnique`、`brew`、`consume`、`forge`、`equipRelic`、`buyMaterials`、`supplies`、`workshop`、`spirit`、`itemGrowth`、`treasure` | Q、I、S；以整项修行／开炉／装配的结果销项。 |
| 炼气、筑基、药庄与旧约 | `qiJourney`、`foundationJourney`、`estateLife`、`shortLoop`、`secretPact`、`sectContest`、`goldenCore`、`ascension`、`break` | O、Q、F、I、S；ascension 在当前实现管筑基／凝丹三段行功。 |
| 金丹以后 | `outerSea`、`goldenStory`、`conclave`、`lizhao`、`artifactGrowth`、`tideSurvey`、`nascentSoul` | G、I、N；包括礼仪、结契、护渡和致死边界。 |
| 跨区活动与信息 | `wayfaring`、`revisit`、`correspondence` | S、G、F；跨域中断按产生不同结算的一端计。 |

旅行另对照 [场景与路线注册](../src/wayfaring/story-routes.ts) 和 [50 条代表路线](all-travel-review-20261116/README.md)。20 个活动旅行域覆盖内陆、开篇、青嶂、雾岭、炼气支线与历练、凝丹、外海、会谷、离照、内比、护送、回春谷、雾岭探访、旧雾海、遗府、社交、同行、擂台、师门差事。照玄旅行由内陆承接。相同结算的双向路段与三种表现方式沿用现有资源回归，需实玩的异地扣费、跨期、中断、恢复另列。

范围截止当前已实现的元婴护渡和可回访内容。[人界终章方案](human-realm-finale-plan.md)中尚未接入的后续、全新手商业验证、听感、低配与 Windows／Steam 平台验收另行跟踪。总数是这张按玩家结果编排的基线清单数，不能由此推算未知缺陷数。后续补证据时移动原编号；新增会改变玩家结果的规则才另起编号。

盘点时在前一提交 `11fe3bc` 隔离运行 57 个相关测试文件，602 项通过。在初盘基线 `31d2ddd` 复跑外宗货单、现场人物、筑基叙事与凝婴准备相关的 5 个文件，64 项通过。两次有重叠，未累计为实玩或全量回归。

P0 更新后，在整合版生产构建的桌面 Chrome 又走了筑基失败补丹到第 354 月、凝丹失败重炼到第 1398 月、护渡强制中断后从第 3532 月续至 3534 月，以及 4 项存档故障与恢复。全量 367 个测试文件、2242 项通过，类型检查和构建通过。
