# 剑院新弟子的头七个月

基线为 `600bb2e`。正式标题进入「新的旅程」，建十六岁男修沈临川，资质山岳之骨。在听松渡口卸药、辨息，选「想有能力护住牵挂的人」，查篓入山，在药庐随铃调息，循红绳抵祠，护体救人、带回成株。回药坪出示引荐纸，辨明绳阵受力，听过门规后拜季衡。全程用 App 按钮，未注入命令、月份、资源或随机种子。

| 游戏月 | 当场操作 | 结算与验证 |
| --- | --- | --- |
| 0 | 拜剑院，在木匣选听松剑经 | 灵石 0→24，灵草 0→4，身份为记名弟子。师门传护身诀，暂未装配。自选剑经当场成为主修。灵剑尚未取得。 |
| 0 | 药坪阵影横扫时反击 | 同一行装，去掉主修伤敌 6、承伤 15；用剑经伤敌 14、承伤 17。试招不推进年月。 |
| 0→1 | 领灯守护夜路，按三段现场线索过坡 | 绕涨水、系归绳接伤者、背风护灯。出发用一月，三次处置不再扣月。验收灵石 24→32、贡献 0→2、已交差 1，存草仍为 4，伤势 0。 |
| 1→2 | 山居案几选历练，行动一月 | 剑意 0→1，修为 0→2。随即装配护身诀，交锋基础减伤 0→2，装配不耗月。 |
| 2→6 | 继续历练，第 3 月赴陆迟相逢、替他送信，再行三月 | 相逢中止第一次三月安排，第 3 月剑意 2、修为 4。再行三月，剑意 2→5、修为 4→10，护身诀使跨过剑意 4 时仍无伤。第 6 月刷新后钱、草、功法和差事记录保留。 |
| 6→7 | 委托加工听松灵剑，再到储物袋实际装备 | 耗 28 石、4 草、一月，先得一阶原纹剑。入袋时仍未佩剑。相同修为、剑意和功法，装备前基础伤害 7，装备后 9。横扫阵影前，用剑经反击的伤敌 15→17，承伤仍为 15。 |
| 7 | 导出备份、刷新继续 | 炼气前期、修为 10/360、剑意 5、4 石 0 草、无伤。主修剑经、辅修护身诀、一阶听松灵剑、贡献 2、交差 1 次。 |

## 从现场纠正的问题

- 药坪上，季衡原先只出现在行礼按钮和对白中。现在他站在温蘅身旁，护路绳阵可直接向他问起；入院后师徒同在演武场。沿用原本的衣冠和人物往事，主角仍随境界选衣装。
- 原师门面板先占去一屏解释筑基受录，下面大块山景旁只有一行功法名称。现将实际可办差事并排放在执事身侧，剑院先列守夜、丹堂先列送药；交差后执事按经历回应。受任、晋升与其他差事仍可选择。
- 佩剑复试时，练习目标原是一只空圈，右上角回执只留下「查看详情」「收起」。现在用现有攻击姿态表现迎面横扫的半透明阵影，并保留紧凑回执标题。
- 收徒对白指向实际可领的夜路差事。散修领过行装再拜师时，本次落名记录按实际领取情况书写。剑经说明区分学会后的历练资格、设为主修的反击效果和敌人存活时才承受的反击代价。

| 对照 | 现场图 |
| --- | --- |
| 1280×720，旧药坪行礼与修后药坪 | [修前](admission-before.jpg) · [修后](admission-720.jpg) |
| 1280×720，首屏师门差事 | [修前](court-before.jpg) · [修后](court-720.jpg) |
| 1600×900，护身诀与实剑装配后的阵影反击 | [佩剑试招](equipped-900.jpg) |

新季衡立绘使用内置 ImageGen，以仓库季衡肖像为身份参考，转换为透明 WebP。原始提示词如下。

> Create a full-length standing game character cutout matching the supplied portrait of Ji Heng exactly: middle-aged Chinese swordsman teacher, dark hair tied high with grey strands, narrow eyes, moustache and short goatee, weathered charcoal layered Chinese robes of linen, simple sheathed straight sword at his hip. Boots visible. Three quarter profile facing screen LEFT, looking towards a shorter student, hands resting calmly. Chinese fine ink and muted mineral color, natural anatomy and soft outdoor daylight, quietly dignified, matching the portrait. Tight vertical full-body composition with small transparent padding, genuine transparent background, no ground or scenery, no text.

## 范围与复验

1280×720 从创建角色连续走到第 7 月；1600×900 用上述正常新档来源的拜师前导出复走拜师至第 7 月。同一浏览器可在案头「备份与迁移」导入。成交与练剑均实际扣月，药坪阵影是游戏内行装对照。所办护送为师门首次守夜，炼气中期独领药队、十八岁擂台和筑基突破均未进入。首轮浏览器序章曾显示画面降级提示，救援仍由现场标记正常完成。此次验收针对桌面浏览器及剑院节点。

定向回归覆盖入道规则、双路线入道界面、付酬与撤回、执事对白、试招和功法数值单位。11 个测试文件 93 项通过，Vue 类型检查通过。整合后的完整测试与构建由集成会话执行。
