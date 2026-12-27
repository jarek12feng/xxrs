import { gateForms, gatePlan } from "./pass-gate";
import { offerAt } from "../turning-point/encounter";
import { adultAgeMonths } from "../hero-age";
import { bereaved } from "../ties/record";
import {poolFight} from "./moon/record";
import {orderReason} from "../combat";
import { foundationArtError } from "./combat-arts";
import { resourceRouteGoal } from "./route-goal";
import { companionPresent } from "../friend-journey/presence";
import { pactTrialComplete } from "../secret-pact/state";
import { pactFightError } from "../secret-pact/rules";
import { heroineGoal, isHeroineAction, heroineError, maleMainline, sharedJourneyDone } from "./heroine";
import { foundationBlock, hasSteady } from "./growth-state";
import { isGrowthAction, growthQuote, routeForBattle } from "./growth";
import { realmStageLabel } from "../progression";
import { formationPreparation } from "../golden-core/preparation";
import type { State } from "../world";
import { challenges, isGuestBout, rankIds, sideChoices } from "./content";
import type { BattleId, JourneyAction } from "./state";
import { springAppointmentQuote, springAppointmentWatchError } from "./spring-appointments";
import { wakeCoreError } from "./old-core";
import { validWellApproach } from "./well-entry";
export { companionPresent };
export const cultivationStage = realmStageLabel;
export function foundationGoal(s: State) {
  const q = s.foundationJourney;
  if (s.realm >= 2 && !q.duel) return q.location === "home" ? "故地已至，可探望旧友、研习御剑，或循云壁海路返回古渡。" : "循旧路回访故人，也可经山路返回听松行前居，再赴外海。";
  if (q.duel)
    return `正在挑战${challenges[q.duel.id].name}；看清来招，也可无新增伤势撤退。`;
  if (q.cultivation < 400 && heroineGoal(s)) return heroineGoal(s);
  if (!s.adventure.road.surveyed)
    return "先以筑基之力走通青嶂关，在云栈旅亭留下归路。";
  if (!q.ferry) return "无名渡传来沉井旧府的消息，可争取适合筑基修行的传承。";
  if (q.ferry === 1)
    return q.location === "ferry" ? "去沉井石阶看归绳和水纹，选好进退再下井。" : "前往无名渡的沉井遗府，争取筑基传承。";
  if (q.inheritance === "none")
    return "查阅井底古刻，选择一条适合自己打法的传承。";
  if (s.spirit?.manual !== "learned" && !q.won.includes("application")) return "试运新法尚需护神之法相承，无名渡内室的回声中封着分念诀。";
  if (!q.won.includes("application")) return "分念诀已研修，可在沉井传承室的试法阵里检验灵元运转。沿用自己熟悉的主修应对乱流，无须为此换装。";
  if (q.ferry === 2) return s.social.gender === "male"
    ? "回码头的离渡石阶。可用沉井传承设法通关，或正面挑战执卫。"
    : "已可修至 200 晋入筑基中期。准备好后可回码头，在离渡石阶挑战执卫，打通三地药路。";
  if (q.ferry === 3) return "执卫已退，渡牌禁光已灭。到离渡石阶决定如何放行，随后可在渡口选路启程。";
  if (q.cultivation < 200) return `再积累 ${200-q.cultivation} 点到筑基中期，前往三地择一取材。`;
  if (q.rescue === 1) return "先辨认信号，确认内部避险处。";
  if (q.rescue === 2) {
    if (q.heroine.supplied) return hasSteady(q)
      ? "补给已送达。回到绳桩，与程砚试绳，商量内侧接应。"
      : "补给已送达。回到绳桩，向程砚学稳脉，再安排内层接应。";
    if (q.won.includes("frontier")) return "外缘已打通。回到绳桩，将补给送入石室。";
    return "击退踏罡彪，送入第一批补给。";
  }
  if (q.rescue === 3) return q.growth.refined
    ? "内层禁制是筑基后期。查看越阶准备，再与程砚接出石室中的同伴。"
    : "内层禁制是筑基后期。查看越阶准备后再入内接应。晋后期仍需炼化机缘主材。";
  if (!q.growth.refined) return resourceRouteGoal(s) || foundationBlock(s);
  if (!pactTrialComplete(s.secretPact)) return "灵元已凝练，照玄旧府仍有一场检验修行的历练。药庄、雪线所得主材同样有效，无需重做古道取材。";
  if (q.cultivation < 400) return `照玄的逆流已走通。再积累 ${400-q.cultivation} 点到后期，便可着手稳脉、贯通周天。`;
  if (!hasSteady(q)) return "可请药庄岑霁助你行功，去古道自行调息，或接应后向程砚请教稳脉。";
  if (!q.condensation && q.cultivation >= 500) return "稳脉与积累已足，当前目标是在云外古道贯通周天。可自行整备，不必继续闭关。";
  if (!q.condensation) return `稳脉已成，当前目标是贯通周天；古道试运需修行至 500（当前 ${q.cultivation}）。`;
  if (!q.won.includes("culmination")) return "到古道石阶上的归流阵独自完成长风归流；已学贯流在换招时增伤减伤。";
  if (q.cultivation < 600) return `归流已通，凝丹是下一道大关。再积累 ${600-q.cultivation} 点至圆满；也可先筹备凝丹主药与灵地，出关后便有着落。`;
  if (!q.epilogue) return q.location === "home"
    ? "已回听松行前居。到窗下卸下行囊，收束这段筑基行旅。"
    : "长风归流已成，回行前居整理行装，便可筹备凝丹。";
  return formationPreparation(s);
}
import {cliffFightAvailable, exhausted} from "./tide-cliff/record";
function exitError(s: State) {
  const q = s.foundationJourney;
  return q.location === "ferry" && q.ferry === 2 && q.inheritance !== "none"
    ? "" : "先探沉井并取得传承";
}
function challengeError(s: State, id: BattleId) {
  if(s.outerSea && s.outerSea.location!=="home")return "从外海古渡沿归山海路回听松，再赴当地的交锋。";
  if (s.foundationJourney.won.includes(id)) return "本场已胜，奖赏已领";
  return s.injury > 2 ? "先静养至伤势不高于 2" : "";
}
export function battleError(s: State, id: BattleId, wellApproach?: unknown) {
  const q = s.foundationJourney,
    e = challenges[id];
  if (!Object.hasOwn(challenges, id)) return "未知挑战";
  if (wellApproach !== undefined && (id !== "well" || !validWellApproach(s, wellApproach)))
    return "须在无名渡井口与在场的苏婉宁分工。";
  const error = challengeError(s, id);
  if (error) return error;
  if (s.stones < (id === "frontier" && q.growth.routes.frontier.choice === "careful" ? 0 : e.cost)) return `需灵石 ${e.cost}；可劳作筹备`;
  if ((rankIds.includes(id) || isGuestBout(id)) && s.age < adultAgeMonths) return "年满十八岁后可参加";
  if (isGuestBout(id)) return s.version >= 161 && s.realm === 1 ? "" : "仅限筑基组接帖";
  if (rankIds.includes(id))
    return rankIds[q.board.wins.length] === id ? "" : "先击败本组前一位对手";
  if(id==="moon")return poolFight(s)?"":"先在云外古道回应苏婉宁，踏上沉月台石阶";
  if (id === "sluice") return cliffFightAvailable(s) ? "" : "先拿到药泉的入门凭据，给古道内侧送去补给并学会稳脉";
  if (id === "rescue" && q.won.includes("sluice") && (!q.cliff || !exhausted(q.cliff)))return "潮水将至，先回断潮崖牵缆或取卷";
  if (id === "pactRival") return pactFightError(s);
  if (id === "application" && s.spirit?.manual !== "learned") return "先在沉井回声阵取得分念诀，并研修三月护住识海";
  if (id === "application") return q.location === "ferry" && q.inheritance !== "none" ? "" : "先在无名渡取得沉井传承，再到试法阵检验灵元运转；可沿用自己的主修";
  if (id === "steady") return q.growth.steadyStudy !== "none" && !hasSteady(q) && q.location === (q.growth.steadyStudy === "medicine" ? "estate" : "frontier") ? "" : "先在药庄备好行功疗程，或在古道研习调息记录";
  if (id === "frontier" && q.location === "frontier" && q.rescue === 2) return "";
  const route = routeForBattle(id);
  if (route) {
    const p=q.growth.routes[route];
    if (q.location !== route || !p.prepared || !p.choice) return "先完成当地机缘整备与现场取舍";
    if (route === "estate" && !q.won.includes("estate")) return "先了解药圃并稳住护圃阵";
    return "";
  }
  if (id === "culmination")
    return q.location === "frontier" && q.condensation
      ? ""
      : "先在古道贯通周天，再试长风归流";
  if (id === "well")
    return q.location === "ferry" && q.ferry === 1 ? "" : "先前往无名渡";
  if (id === "exit") return exitError(s);
  if (id === "estate" || id === "snow")
    return q.location === id && q.sides[id].step === 1
      ? ""
      : "先到当地了解险阻与旧记录";
  if (id === "frontier")
    return q.location === "frontier" && q.rescue === 2
      ? ""
      : "先向陶泊问清消息，再辨认石室里的回讯";
  return q.location === "frontier" &&
    q.rescue === 3 &&
    q.won.includes("frontier")
    ? ""
    : "先打通外缘、送入补给，再与程砚商量接应";
}
export function journeyActionError(s: State, a: JourneyAction): string {
  const q = s.foundationJourney;
  if (s.wayfaring?.trip && (a.kind !== "travel" || a.destination !== s.wayfaring.trip.to)) return "先结束途中行程";
  if (
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel ||
    s.expedition.duel
  )
    return "先处理眼前之事或结束交锋";
  if (s.realm < 1) return "筑基后开放";
  if ("art" in a && a.art !== undefined && (a.kind !== "move" || typeof a.art !== "string" || !a.art))
    return "招式与行动不符";
  if (a.kind === "pactChoice") return q.duel?.id === "pactRival" ? offerAt(s, a.choice)?.error ?? "时机已过" : "没有夺简之争";
  if (q.duel && a.kind==="move" && a.order && a.order!=="rest")
    if (!q.duel.spirit || orderReason(q.duel.spirit,a.order,s.nascentJourney.growth.cultivation,false))
      return "眼前的修为、阵位或剩余神念不足以施这道副令。";
  if (q.duel)
    return a.kind === "move" || a.kind === "withdraw"
      ? a.kind === "move" ? foundationArtError(s, a.move, a.art) : ""
      : "交锋中不能换装、旅行或另领奖励";
  if (a.kind === "move" || a.kind === "withdraw") return "当前没有交锋";
  if (a.kind === "wakeCore") return wakeCoreError(s, a);
  if (a.kind === "springAppointment") return springAppointmentQuote(s, a.site, a.month).error;
  if (a.kind === "springAppointmentWatch") return springAppointmentWatchError(s);
  if (isHeroineAction(a)) return heroineError(s,a);
  if (isGrowthAction(a)) return growthQuote(s,a).error;
  if (a.kind === "passGate") {
    if (typeof a.form !== "string" || !Object.hasOwn(gateForms, a.form)) return "没有这道传承。";
    return challengeError(s, "exit") || exitError(s) || gatePlan(s, a.form).error;
  }
  if (a.kind === "battle") return battleError(s, a.battle, a.wellApproach);
  if (a.kind === "travel") {
    if (
      !["home", "ferry", "estate", "snow", "inn", "frontier"].includes(
        a.destination,
      )
    )
      return "未知目的地";
    if (a.destination === "ferry" && maleMainline(s) && q.heroine.meeting === "none") return "先在行前居接续青嶂勘路，与苏婉宁一同开路";
    if (a.destination === q.location && s.secretPact.site === "away") return "已在此处";
    if (a.destination !== "home" && !s.adventure.road.surveyed)
      return "先走通青嶂关并记录归路";
    if (!["home", "ferry"].includes(a.destination) && q.ferry < 4)
      return "先到无名渡的离渡石阶，为渡客打通药路出口";
    return "";
  }
  if (a.kind === "inherit")
    return q.location === "ferry" &&
      q.ferry === 2 &&
      q.inheritance === "none" &&
      ["spring", "blade", "breath"].includes(a.technique)
      ? ""
      : "此刻不能领取传承";
  if (
    ["sister", "reuniteSister", "evidence", "consent", "ferryOutcome"].includes(
      a.kind,
    )
  ) {
    if (q.location !== "ferry" || !q.ferry) return "先到无名渡";
    if (a.kind === "sister")
      return q.sister === "none" ? "" : "已经接下这次寻亲";
    if (a.kind === "reuniteSister")
      return q.sister === "promised" && q.ferry >= 2
        ? ""
        : "答应寻亲并打通外府后，可去侧院打听消息";
    if (a.kind === "consent")
      return q.sister === "reunited" && !q.consent
        ? ""
        : "先查清讣帖，再核实公开范围";
    if (a.kind === "evidence")
      return !["paper", "registry", "control"].includes(a.evidence) ||
        q.evidence.includes(a.evidence)
        ? "没有新的可核实记录"
        : a.evidence === "control" && q.ferry < 2
          ? "先进入外府"
          : "";
    if (a.kind === "ferryOutcome") {
      if (q.ferry < 3 || !["open", "escort", "break"].includes(a.outcome))
        return "先打通离渡通路";
      if (q.ferryOutcome === a.outcome || q.ferryOutcome === "open")
        return "已完成这一交接";
      if (q.ferry === 4 && a.outcome !== "open")
        return "渡客已经离岸，仍可补证追责，离渡之事已无法重来";
      if (a.outcome === "open" && (q.evidence.length < 3 || !q.consent))
        return "需三份相互印证的记录，并核实郁晚舟准许公开的范围；可先护送或破禁";
      return "";
    }
  }
  if (a.kind === "sideInvestigate" || a.kind === "sideResolve") {
    if (!Object.hasOwn(q.sides, a.side) || q.location !== a.side || q.ferry < 4)
      return "先到对应地点";
    const side = q.sides[a.side];
    if (a.kind === "sideInvestigate")
      return side.step === 0 || (a.side === "inn" && side.step === 1) ? "" : "已核实这段线索";
    if (side.step !== 2 || !Object.hasOwn(sideChoices[a.side], a.outcome))
      return "先完成现场历险或跟随阿团";
    return "";
  }
  if (a.kind === "revisit") {
    if (!["estate", "snow", "inn"].includes(a.side)) return "未知回访地点";
    return q.location === a.side &&
      q.sides[a.side].step === 3 &&
      !q.aftermath[a.side]
      ? ""
      : "当地事务未了，或此番已回访过";
  }
  if (a.kind === "epilogue")
    return q.location === "home" && q.cultivation === 600 && q.won.includes("culmination") && !q.epilogue
      ? ""
      : "完成长风归流后回听松行前居";
  if (a.kind === "sharedMoment")
    return q.location === "home" &&
      companionPresent(s) &&
      q.bond === "covenant" &&
      !q.sharedMoment
      ? ""
      : "结契后双方在行前居时，可共度一次出行前的晚饭";
  if (a.kind === "oldFriend")
    return q.ferry >= 4 && !q.oldFriend
      ? ""
      : "完成无名渡后可接续陆迟近况，仅记录一次";
  if (
    [
      "contact",
      "propose",
      "covenant",
      "prepareTogether",
      "depart",
      "reunion",
    ].includes(a.kind)
  ) {
    if (
      !s.social.met ||
      !s.social.gender ||
      (!maleMainline(s) && s.age < adultAgeMonths) ||
      !sharedJourneyDone(s)
    )
      return "成年相识后，先相约同行一次";
    if (s.adventure.mist.partner === "companion" && !s.adventure.mist.settled)
      return "先收束已经约好的雾海同行";
    if (a.kind === "reunion")
      return q.location === "home" &&
        q.whereabouts === "away" &&
        q.departedAt !== null &&
        s.month >= q.departedAt + 3
        ? ""
        : "分别三个月后，回听松行前居按约见面";
    if (!companionPresent(s) || q.location !== "home")
      return "对方不在听松行前居；可查看已知去向";
    if (a.kind === "contact")
      return q.contact === "none" && ["letters", "station"].includes(a.contact)
        ? ""
        : "已经约好联系办法";
    if ((a.kind==="propose"||a.kind==="covenant")&&s.ties?.choice==="apart")return "你们已经约好相爱而不结契";
    if(a.kind==="prepareTogether"&&bereaved(s))return "她已不再赴私约";
    if (a.kind === "propose")
      return s.age >= adultAgeMonths && s.social.bonded && q.contact !== "none" && q.bond === "none"
        ? ""
        : "须已定情、商定联络，双方再表达结契意愿";
    if (a.kind === "covenant")
      return q.bond === "promised" ? "" : "先商议结契，再明确答应";
    if (a.kind === "prepareTogether")
      return q.aid
        ? "护脉药包尚未用过，无须再备"
        : s.herbs < 2
          ? "需灵草 2；朋友也能共同准备"
          : "";
    if (a.kind === "depart")
      return q.contact !== "none" && !q.reunion && q.whereabouts === "home"
        ? ""
        : "先约好联络；这趟远行已经安排过了";
  }
  if (["report", "signal", "supply", "mentor", "finish"].includes(a.kind)) {
    if (q.location !== "frontier" || q.ferry < 4) return "先到云外古道";
    if (a.kind === "report" && !pactTrialComplete(s.secretPact)) return "须先完成「照玄逆流」历练。";
    if (a.kind === "report") {
      if (q.rescue !== 0) return "已核实古道消息";
      const required = maleMainline(s) ? 400 : 240;
      if (q.cultivation < required) return `筑基修行需达到 ${required}，当前 ${q.cultivation}`;
      if (q.whereabouts === "away" || (maleMainline(s) && !q.reunion)) return "先与同伴在听松行前居按约重逢";
      if (maleMainline(s) && !q.heroine.expedition) return "先回听松听苏婉宁与闻岑小队的探路计划";
      return "";
    }
    if (a.kind === "signal") return q.rescue === 1 ? "" : "先核实古道事故";
    if (a.kind === "supply")
      return q.rescue === 2 && q.won.includes("frontier") && !q.heroine.supplied ? (s.herbs >= 2 ? "" : "需灵草 2 送入避险处；可采药") : "先确认处境并打通外缘；补给只送一次";
    if (a.kind === "mentor")
      return q.rescue === 2 && q.won.includes("frontier") && q.heroine.supplied
        ? ""
        : "先打通外缘并送入补给";
    if (a.kind === "finish")
      return hasSteady(q) && q.growth.refined && q.cultivation >= 500 && !q.condensation
        ? ""
        : "学会任一种稳脉法，灵元凝练并积累至 500";
  }
  return "当前无法执行";
}
