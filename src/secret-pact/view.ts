import { entranceCurrent } from "./entrance-current";
import { flowRecovery, flowArt, windLead, windLineDamage } from "./flow-arts";
import { yardMark, injuredWrist } from "./practice";
import { vowRecoilQuote } from "../proof-chronicle/rules";
import { foreignLedgers } from './foreign-ledger';
import { activeCombatScale, combatUnit } from "../combat";
import { pactCompensation, pactManualEffect, yeHoldsExitLine } from "./values";
import { pactSparAtInn, pactSparUnlocked } from "./sparring";
import { projectInteractions } from "../story-interactions";
import { pactDivisionRecord, flowCue, flowMistakeDamage, hasPactMaterial, revisionQuote, type PactRevisionAction } from "./revision";
import { pactQuote } from "./rules";
import { hasEquippedRelic } from "../equipment";
import type { State } from "../world";
import { challenges } from "../foundation-journey/content";
import { foundationPower } from "../foundation-journey/combat";
import { mainTraining, supportTraining } from "../growth";
import type { PactAction } from "./rules";
export function pactView(s: State) {
  const unit = activeCombatScale(s);
  const enemyUnit = s.foundationJourney.duel?.enemyScale ?? (s.foundationJourney.duel ? 1 : combatUnit(1));
  const p = s.secretPact,
    q = s.foundationJourney;
  const materialReady = hasPactMaterial(s);
  let next =
    `叶照摊开古道支脉的石门拓图。贺崇用左手压住纸角，给你看“补脉”两字：“我右腕的伤，十几年了。”门内的罡风须到筑基中期才能抵住。照玄护脉法：${pactManualEffect(s)}`;
  const actions: { action: PactAction; label: string; detail: string }[] = [];
  const add = (action: PactAction, label: string, detail = "") =>
    actions.push({ action, label, detail });
  if (["none", "declined"].includes(p.stage)) {
    if (p.stage === "declined") next = "叶照翻到拓图背面，前次空下的落款还在。贺崇把钱袋搁在手边。";
    add(
      "promise",
      "约定中期同行",
      materialReady ? "取材已毕，约好后可查往照玄的路。两位道友愿等你整备。" : "两位道友愿等。到筑基中期，从药庄、雪线或古道取回一份主材，再来会合。",
    );
    if (p.stage === "none")
      add(
        "decline",
        "暂不同行",
        "今日先辞谢。往后仍可来信相约，借府中的逆流检验灵元。",
      );
  } else if (p.stage === "promised") {
    next =
      q.cultivation < 200
        ? "贺崇已至中期，仍在寻治伤之法。叶照来信说阵具已备好，等你灵息稳固。先修至筑基中期，三地任选一路取材后会合。"
        : p.site === "zhaoxuan"
          ? "叶照在石门旁收起拓图，邀你沿阵脚走一圈，商定是留下归绳，还是轻装穿过罡风。"
          : materialReady
            ? "叶照在拓图上圈出了会合的石门。你已取过主材，带上行装，就能沿图去寻他们。"
            : "叶照传来会合方位，贺崇已备好护门之剑。待你从药庄、雪线或古道取回主材，便可循图前往。";
    add(
      "enterAnchor",
      "备药留退路",
      `一月，灵草 2。药屑随风显出流向，阵钉可承第一股逆流；若贺崇毁约，叶照可依阵钉使争宝首合承伤 −${4 * unit}。`,
    );
    add(
      "enterLight",
      "轻装入府",
      windLead(s)
        ? `一月，不耗灵草。首合可听风引绳落钉（护体 −${windLineDamage}），也可硬扛（护体 −15，争宝首合承伤 +${3 * unit}）。`
        : `一月，不耗灵草。第一股逆流须亲身承住，护体 −15；争宝首合因退路不稳承伤 +${3 * unit}。`,
    );
  } else if (p.stage === "inside" && p.trial === "division") {
    next =
      "玉简只有一枚，受法时简会裂开。贺崇解下钱袋，叶照在石台另一头摊开旧约。";
    add(
      "yield",
      "让他受法",
      `得灵石 ${pactCompensation}，叶照接绳，日后有补给。`,
    );
    add(
      "insist",
      "拒绝让宝，要求依约商议",
      "贺崇拔剑，叶照守桩。可战可退。",
    );
    const recoil = vowRecoilQuote(s, 'pactSeize');
    add(
      "seize",
      "趁验阵夺简",
      "你先毁约。叶照撤护，须独自出府。" + (recoil ? `${recoil}。` : ""),
    );
    add(
      "leave",
      "留下玉简",
      "保留主材，独自离府。此事不结怨。",
    );
  } else if (p.stage === "betrayed") {
    next =
      p.aggressor === "rival"
        ? "叶照在外桩打了个活结。「要走就拉绳。我守着门，等你出来。」"
        : "贺崇横剑拦住石台。叶照把阵盘收了起来，手已离开归绳。";
    add(
      "leave",
      "保全所得退出",
      "不新增伤势；日后可回古道追索，也可传信止争。",
    );
  } else {
    const enemy = ["won", "seized", "retreated"].includes(p.outcome);
    const division = pactDivisionRecord(p);
    const afterDivision = p.settled
      ? "驿主在照玄旧约上盖了印。往后谁也不得再讨这枚玉简。"
      : enemy
        ? "断碑驿可见证止争，也可先走自己的修行路。"
        : p.trial === "complete"
          ? q.growth.refined
            ? "逆流已经走通，炼化过的主材还在。可回住处继续修炼。"
            : "逆流已经走通，可带着这次行路的体会，继续凝练已得主材。"
          : "此番分取已定，先循归绳走出险阵。此前的取材所得仍然保留。";
    next = (p.savedYe ? "叶照把你接过了外桩，归绳上还留着两道血痕。照玄逆流已过。" : "") + division + afterDivision;
    if (["exchange", "yield"].includes(p.outcome) && !p.supplies)
      add(
        "supplies",
        "收取贺崇寄来的补给",
        "一次回春散 2；不耗月份，无须回旧地。",
      );
    if (enemy && !p.settled && !p.hazard)
      add(
        "settle",
        "传信了结玉简之争",
        p.manual && p.aggressor === "player"
          ? `灵草 6、灵石 ${pactCompensation}，助他另寻治伤之法；保留已学护脉法，双方不再追索，不恢复同行。`
          : p.manual ? "叶照核对先毁约的事实，免费止争；已学护脉法保留，不欠玉简。" : "放弃追索玉简。止争约只管这一桩，不恢复同行。",
      );
  }
  const atInn = p.site === "brokenStele";
  const friendly = pactSparAtInn(p);
  if (!atInn && pactSparUnlocked(p) && !p.sparred) {
    next += " 贺崇说，若路过断碑驿，可以去找他试剑。";
  }
  if (atInn && !p.hazard) {
    next = friendly
      ? p.sparred
        ? "贺崇把剑挂回腰间，右手拢进袖口。「照玄出来那天，我还得用左手拎它。」"
        : injuredWrist(s)
          ? "贺崇将右腕的布条又紧了一圈。「这回可得两只手一起上了。来，陪我拆三招？」"
          : "贺崇翻过右腕，剑尖贴着砖缝折回。听见脚步，他抬起眼：「来，陪我拆三招？」"
      : p.settled
      ? "驿主收起双方的原信，在止争约上写下「照玄玉简，两清」。"
      : `${p.manual ? "护路修士替贺崇送来原信" : "贺崇带着原信赴约"}，驿主已腾出空院。可请叶照作证核对旧约，也可到院中较量。`;
    if (!p.sparred) next = yardMark(s) + next;
    if (friendly && !p.sparred)
      add("spar", "与贺崇拆三招", "当场切磋，不耗年月和物资，失手也不添伤。");
  }
  if (p.hazard) {
    actions.length = 0;
    const cue = flowCue(s);
    const objective = atInn ? "拆完三招" : "走通逆流";
    const rounds = `护体 ${p.hazard.hp}/100，${atInn ? `第${p.hazard.turn + 1}合 · 拆招` : "通路"} ${p.hazard.progress}/3。`;
    next = `${cue ? cue.text : ""} ${rounds}` + (friendly
      ? `失手扣 ${flowMistakeDamage(p)} 护体。六回合或护体耗尽时收剑，可重试。`
      : `失误承伤 ${flowMistakeDamage(p)}${yeHoldsExitLine(p) ? "，叶照守外桩已减去10点" : ""}。六回合内未能${objective}，或护体耗尽，都会败退，伤势 +2。`);
    const recovery = cue && p.hazard.progress < 2 && !entranceCurrent(p) && flowRecovery(s,cue.expected);
    if (recovery) next += recovery.name + "，接对这一招可补护体 " + recovery.hp + "。";
    const art = flowArt(s);
    if (art) add(art.action, art.label, art.detail);
    add(
      "guardFlow",
      p.site === "brokenStele" ? "守势接招" : "护住阵脚",
      atInn ? "稳住脚步，架住迎面的剑势。" : "承住正面逆流，给归绳留出空隙。",
    );
    add(
      "readFlow",
      p.site === "brokenStele" ? "辨明剑影" : "辨明回流",
      atInn ? "看准侧身递来的实招。" : p.trial === "crossing" ? "辨出通向石门的细流。" : "辨出与出口相连的细流。",
    );
    add(
      "breakFlow",
      p.site === "brokenStele" ? "趁隙反击" : "切开阵隙",
      atInn ? "抓住空当递剑。" : "趁已辨明的阵隙打开通路。",
    );
    add("withdrawFlow", atInn ? "收剑退回院门" : "沿归绳撤回",
      friendly ? "暂且收剑，改日还能再拆。" : atInn ? "此番罢手，不添伤势；旧约仍待了结。" : "无新增伤势；未完成的历练不会算作通过。");
  } else if (
    ["crossing", "escape", "stabilize"].includes(p.trial) &&
    p.site === "zhaoxuan"
  ) {
    actions.length = 0;
    next =
      p.trial === "crossing"
        ? "门外逆流尚未走通。可以先静养整备，再重新护阵。"
        : "分取已经记下。出口还横着一道逆流，须亲自走通，才算完成照玄历练。";
    add(
      "retryFlow",
      p.trial === "crossing" ? "重入门前逆流" : "稳住离府通路",
      `一月；失误承伤 ${flowMistakeDamage(p)}${yeHoldsExitLine(p) ? "，叶照仍守着归绳" : ""}。败退添伤，已得主材与法门保留。`,
    );
  }
  if (!p.hazard && p.trial !== "division") {
    const ledger = q.location === "estate" || q.location === "frontier" || q.location === "snow" ? foreignLedgers[q.location] : null;
    const story: [PactRevisionAction, string, string][] = [
      ["identityAccept", "接下护药合作", s.journey.branch === "none"
        ? "同路时护送药队，仍为散修，不入宗籍。"
        : "得空时带队护药，不排固定轮值。"],
      ["identityDecline", "婉拒固定职责", s.journey.branch === "none"
        ? "暂不接下邀约，日后仍可来往。"
        : "暂不领队，仍可回山求教、与同门同行。"],
      [
        "observeScale",
        "核对沉井旧刻度",
        "沿着今日的水痕找过去，看看井壁旧刻在同一水位记下了多高的灵潮。",
      ],

      [
        "replyHome",
        "托药队转交回信",
        "请药队下次过老药铺时，先打听谁还在那里，再转交回信。",
      ],
      ["keepHome", "收好家乡旧信", "把旧信收回行囊，这一趟先不捎话。"],
      ["notice", "收断碑驿来信", "驿主留了原信，何时去都可。"],
      ["preparePursuit", "备好对质药包", "灵草 2；失误承伤从 45 降至 35。"],
      [
        "confront",
        "院中较量，胜后止争",
        "一月；不杀人，不退还已学法门，败退伤势 +2 可再来。",
      ],
      [
        "witness",
        "请见证人核对旧约",
        p.aggressor === "player"
          ? `承认先毁约，草 6、石 ${pactCompensation} 作治伤补偿；不会恢复信任。`
          : "贺崇先毁约，叶照作证，免费止争；不欠玉简。",
      ],
    ];
    if (ledger) story.push(["foreignNews", ledger.action, ledger.detail]);
    for (const [a, label, detail] of story)
      if (!revisionQuote(s, a).error) add(a, label, detail);
  }
  const power = foundationPower(s);
  const preparation = [
    s.injury ? `伤势 ${s.injury}：先静养，免得带伤争宝。` : "伤势已平。",
    mainTraining(s) < 2 ? "主修尚未通达，可于功法中研修。" : "主修已通达。",
    !hasEquippedRelic(s, 2)
      ? "可于丹器处精炼法器，补足攻守。"
      : "已备二阶灵器。",
    supportTraining(s) < 2
      ? "辅修仍可研修，护身之力尚有余地。"
      : "辅修已通达。",
    "长春守势需留灵草；也可先炼化所选路线主材、提升修为，再来赴约。",
  ];
  return {
    preparation,
    power,
    manualEffect: pactManualEffect(s),
    rival: { ...challenges.pactRival, hp: challenges.pactRival.hp * enemyUnit, attack: challenges.pactRival.attack * enemyUnit },
    next,
    actions: projectInteractions(s, actions, pactQuote),
    visible: s.realm === 1,
    fight:
      !p.hazard &&
      p.site === "zhaoxuan" &&
      (p.stage === "betrayed" ||
        (p.outcome === "retreated" && !p.settled)),
    relationship: p.settled
      ? "玉简之争已结"
      : p.aggressor === "player"
        ? "你先夺简 · 失信于叶照"
        : p.aggressor === "rival"
          ? "贺崇先夺简 · 叶照作证"
          : ["exchange", "yield"].includes(p.outcome)
            ? "分取守约 · 同行情谊尚在"
            : p.stage === "resolved"
              ? "各循其路"
              : "同道相约",
  };
}
