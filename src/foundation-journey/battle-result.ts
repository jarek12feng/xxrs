import { estateChangedHands } from "./estate-shift";
import {poolHere} from "./moon/record";
import {raceLine} from "./moon/story";
import type { State } from "../world";
import { challenges, destinations, isGuestBout, rankIds } from "./content";
import { foundationBoard } from "./view";
import { foundationGoal } from "./progression";
import { resourceRouteGoal } from "./route-goal";

export function foundationBattleNext(before: State, after: State, outcome: "win" | "loss" | "withdraw") {
  if (before.goldenCore.duel) {
    return outcome === "win"
      ? "木鹿垂首让开药垄。到药床采下凝露芝心，再归山炼丹。"
      : "查看归途回到听松行前居。可先静养或补给，再从山路整备行装，重赴药圃。";
  }
  if (before.sectContest.duel) {
    const contest = after.sectContest;
    if (contest.stage === "finished") {
      return contest.best > contest.claimed
        ? "本届赛签已收。到记名执事处查看成绩，领取这一届的补给。"
        : "本届赛签已收，可以从下山路离开松间石台。";
    }
    return `回到石台，可整备后应战第 ${contest.results.length + 1} 场，也可交还赛签。`;
  }

  const duel = before.foundationJourney.duel;
  if (!duel) return;
  const journey = after.foundationJourney;
  const { id } = duel;
  if (isGuestBout(id)) return outcome === "win"
    ? "战帖已销，试剑榜名次不变。"
    : "榜外切磋不计名次。整备后可回试剑榜再次接帖。";
  if (rankIds.includes(id)) return foundationBoard(after).next;
  if (id === "moon") {
    const rope = journey.moon?.pulled ? "苏婉宁腕上还缠着拉你时崩断的归索。" : "";
    return rope + (outcome === "win" ? "回沉月台。苏婉宁捧着一汪水，等你来看。" : "整备后可再试。" + raceLine(after));
  }
  if (id==="sluice")return outcome==="win"?"回到断潮崖，趁潮水没过石台前接人或取卷。":"药泉侧门仍开，整备后可再战，也可从原路接应。";
  if (id === "pactRival") {
    if (after.secretPact.savedYe) return "你救下叶照，二人借归绳走通逆流。照玄护脉法已得，可直接离府。";
    if (after.secretPact.trial === "complete") {
      return outcome === "win" ? "既有通路可用，带着护脉法离府。" : "既有通路可用，可离府休整，日后追索或传信止争。";
    }
    return "沿归绳稳住退路，再亲自走过离府逆流。先前取得的晋升主材仍在。";
  }
  if (outcome !== "win") {
    const preparation = after.injury > 2 ? "先静养至伤势不高于 2，再" : "可整备后再";
    return `回到${destinations[journey.location].name}，${preparation}试${challenges[id].name}。`;
  }
  switch (id) {
    case "well": return "守府石偶让开了，沉井传承室已经打开。";
    case "application":
    case "exit": return foundationGoal(after);
    case "estate": return estateChangedHands(after) ? "护圃阵已稳。找许家药工或阙家掌柜，商议旧欠。" : "护圃阵已稳。找许芦或阙明棠，商议如何处理药工旧账。也可查看老根下露出的细渠。";
    case "snow": return "西门留引已试通。到西门石案，商议旧记录的处置。";
    case "salamander": return resourceRouteGoal(after) || "养元药心已入手。找岑霁，在药庄调匀药性。";
    case "deer": return "霜角鹿已退。回雪线采髓处处理寒髓晶，化去寒性后再引入灵元。";
    case "frontier": return journey.rescue === 2
      ? foundationGoal(after)
      : "踏罡彪已退。回古道取材处处理归元阵髓，再安排后续历练。";
    case "rescue": return poolHere(after) ? "苏婉宁把一根细绳塞进你手里。「我找到一朵白莲。去沉月台看看？」" : "队员已在落脚点安顿。可去看看归绳和众人的近况。" + foundationGoal(after);
    case "steady": return journey.cultivation >= 500
      ? "稳脉已学成。现在可到云外古道贯通周天。"
      : "稳脉已学成。继续积累修行至 500，便可在云外古道贯通周天。";
    case "culmination": return journey.cultivation >= 600
      ? "长风归流已成。回听松行前居整理行装，接续凝丹筹备。"
      : "长风归流已成。修至 600 圆满后，回听松行前居整理行装。";
  }
}
